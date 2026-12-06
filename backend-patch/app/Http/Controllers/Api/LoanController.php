<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoanRequest;
use App\Http\Resources\LoanResource;
use App\Models\Book;
use App\Models\Loan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class LoanController extends Controller
{
    /** GET /api/loans (login) */
    public function index(Request $request): JsonResponse
    {
        // Hanya tampilkan peminjaman milik pengguna yang sedang login.
        $loans = Loan::with(['book:id,judul', 'user:id,name'])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar peminjaman.',
            'data'    => LoanResource::collection($loans),
        ]);
    }

    /** GET /api/loans/{id} (login) */
    public function show(Loan $loan): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Detail peminjaman.',
            'data'    => new LoanResource($loan->load(['book:id,judul', 'user:id,name'])),
        ]);
    }

    /** POST /api/loans (login) - user_id diambil dari token, bukan dari input */
    public function store(LoanRequest $request): JsonResponse
    {
        $loan = DB::transaction(function () use ($request) {
            $book   = Book::lockForUpdate()->findOrFail($request->book_id);
            $status = $request->input('status', 'Dipinjam');

            if ($status === 'Dipinjam') {
                $this->kurangiStok($book);
            }

            return Loan::create([
                'book_id'         => $book->id,
                'user_id'         => $request->user()->id,
                'tanggal_pinjam'  => $request->tanggal_pinjam,
                'tanggal_kembali' => $request->tanggal_kembali,
                'status'          => $status,
            ]);
        });

        return response()->json([
            'success' => true,
            'message' => 'Peminjaman berhasil dicatat.',
            'data'    => new LoanResource($loan->load(['book:id,judul', 'user:id,name'])),
        ], 201);
    }

    /** PUT/PATCH /api/loans/{id} (login, hanya pemilik) - cek 403 ada di LoanRequest */
    public function update(LoanRequest $request, Loan $loan): JsonResponse
    {
        DB::transaction(function () use ($request, $loan) {
            $book      = Book::lockForUpdate()->findOrFail($loan->book_id);
            $data      = $request->validated();
            $oldStatus = $loan->status;
            $newStatus = $data['status'] ?? $oldStatus;

            if ($oldStatus === 'Dipinjam' && $newStatus === 'Dikembalikan') {
                $book->increment('stok');
                $data['tanggal_kembali'] = $data['tanggal_kembali'] ?? now()->toDateString();
            } elseif ($oldStatus === 'Dikembalikan' && $newStatus === 'Dipinjam') {
                $this->kurangiStok($book);
                $data['tanggal_kembali'] = null;
            }

            $loan->update($data);
        });

        return response()->json([
            'success' => true,
            'message' => 'Peminjaman berhasil diperbarui.',
            'data'    => new LoanResource($loan->fresh()->load(['book:id,judul', 'user:id,name'])),
        ]);
    }

    /** DELETE /api/loans/{id} (login, hanya pemilik) */
    public function destroy(Request $request, Loan $loan): JsonResponse
    {
        if (! $loan->isOwnedBy($request->user())) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak berhak menghapus peminjaman milik pengguna lain.',
            ], 403);
        }

        DB::transaction(function () use ($loan) {
            // buku yang masih dipinjam dikembalikan stoknya saat catatan dihapus
            if ($loan->status === 'Dipinjam') {
                Book::whereKey($loan->book_id)->increment('stok');
            }
            $loan->delete();
        });

        return response()->json([
            'success' => true,
            'message' => 'Peminjaman berhasil dihapus.',
        ]);
    }

    private function kurangiStok(Book $book): void
    {
        if ($book->stok < 1) {
            throw ValidationException::withMessages([
                'book_id' => ['Stok buku habis, tidak dapat dipinjam.'],
            ]);
        }

        $book->decrement('stok');
    }
}
