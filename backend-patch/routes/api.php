<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookController;
use App\Http\Controllers\Api\LoanController;
use Illuminate\Support\Facades\Route;

// ---- Publik ----
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::get('/books', [BookController::class, 'index']);
Route::get('/books/{book}', [BookController::class, 'show']);
Route::get('/books/{book}/cover', [BookController::class, 'cover']);

// ---- Wajib login (token Sanctum) ----
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::post('/books', [BookController::class, 'store']);
    // PHP tidak membaca form-data pada PUT, maka ubah buku (+cover) memakai POST
    // (boleh ditambah field _method=PUT). PUT biasa tetap bisa untuk JSON tanpa file.
    Route::post('/books/{book}', [BookController::class, 'update']);
    Route::match(['put', 'patch'], '/books/{book}', [BookController::class, 'update']);
    Route::delete('/books/{book}', [BookController::class, 'destroy']);

    Route::apiResource('loans', LoanController::class);
});
