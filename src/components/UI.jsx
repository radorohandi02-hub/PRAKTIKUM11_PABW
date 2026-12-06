import { Link, Navigate } from 'react-router-dom'
import { BookOpen, Library, LogIn, LogOut, UserPlus, BookMarked } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
export function ProtectedRoute({ children }) { const { user, loading } = useAuth(); if (loading) return <Loading/>; return user ? children : <Navigate to="/login" replace/> }
export function Loading() { return <div className="loading"><span className="spinner"/>Memuat data...</div> }
export function Alert({ children, type='error' }) { if (!children) return null; return <div className={`alert ${type}`}>{children}</div> }
export function Header() {
 const { user, logout } = useAuth()
 return <header className="header"><div className="nav-wrap"><Link to="/" className="brand"><span className="brand-icon"><Library size={22}/></span><span>Si<span className="brand-accent">Pustaka</span><small>PERPUSTAKAAN DIGITAL</small></span></Link><nav><Link to="/">Katalog Buku</Link>{user && <Link to="/loans">Peminjaman</Link>}</nav><div className="nav-actions">{user ? <><span className="user-chip">{user.name}</span><button className="btn btn-outline btn-sm" onClick={async()=>{try{await logout()}catch(e){alert(e.message)}}}><LogOut size={15}/> Keluar</button></> : <><Link className="btn btn-ghost btn-sm" to="/login"><LogIn size={15}/> Masuk</Link><Link className="btn btn-primary btn-sm" to="/register"><UserPlus size={15}/> Daftar</Link></>}</div></div></header>
}
export function Empty({ title='Belum ada data', detail='Silakan coba kembali nanti.' }) { return <div className="empty"><BookOpen size={34}/><b>{title}</b><span>{detail}</span></div> }
export function PageTitle({ eyebrow, title, detail, children }) { return <div className="page-title"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{detail}</p></div>{children}</div> }
