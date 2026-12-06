import { Routes,Route } from 'react-router-dom'
import { Header,ProtectedRoute } from './components/UI'
import { Books,BookDetail } from './pages/Books'
import { Login,Register } from './pages/Auth'
import Loans from './pages/Loans'
function Footer(){return <footer className="footer"><div className="container footer-inner"><span>© {new Date().getFullYear()} SiPustaka</span><span>Perpustakaan Digital · Baca, Tumbuh, Berkarya.</span></div></footer>}
export default function App(){return <><Header/><Routes><Route path="/" element={<Books/>}/><Route path="/books/:id" element={<BookDetail/>}/><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route path="/loans" element={<ProtectedRoute><Loans/></ProtectedRoute>}/><Route path="*" element={<Books/>}/></Routes><Footer/></>}
