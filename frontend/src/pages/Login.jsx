import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const ROLES = [
  { id:'student', label:'Student',        icon:'🎓', color:'#00d4ff', desc:'View your performance & predictions' },
  { id:'faculty', label:'Faculty',         icon:'📚', color:'#00e896', desc:'Monitor class performance & alerts' },
  { id:'hod',     label:'HOD',             icon:'🏛️', color:'#ffc846', desc:'Department-wide analytics & insights' },
  { id:'admin',   label:'Admin',           icon:'⚙️', color:'#a78bfa', desc:'Full system control & ML management' },
];

const DEMO_CREDS = {
  student: { email:'student@edu.in', password:'student123' },
  faculty: { email:'faculty@edu.in', password:'faculty123' },
  hod:     { email:'hod@edu.in',     password:'hod123' },
  admin:   { email:'admin@edu.in',   password:'admin123' },
};

export default function LoginPage() {
  const [role,    setRole]    = useState('student');
  const [email,   setEmail]   = useState('student@edu.in');
  const [password,setPassword]= useState('student123');
  const [err,     setErr]     = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();

  const handleRoleChange = (r) => {
    setRole(r);
    const creds = DEMO_CREDS[r];
    setEmail(creds.email);
    setPassword(creds.password);
    setErr('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErr('');
    try {
      const user = await login(email, password, role);
      nav(`/${user.role}`);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  const active = ROLES.find(r => r.id === role);

  return (
    <div style={S.page}>
      {/* Background grid */}
      <div style={S.grid}/>

      <div style={S.card}>
        {/* Header */}
        <div style={S.header}>
          <div style={S.logoRow}>
            <div style={{...S.logoIcon, background:`linear-gradient(135deg,${active.color},#a78bfa)`}}>🎓</div>
            <div>
              <div style={S.logoText}>EduPredict <span style={{color:active.color}}>AI</span></div>
              <div style={S.logoSub}>ML-Powered Academic Intelligence</div>
            </div>
          </div>
        </div>

        {/* Role Selector */}
        <div style={S.roleGrid}>
          {ROLES.map(r => (
            <div key={r.id}
              onClick={() => handleRoleChange(r.id)}
              style={{...S.roleCard, ...(role===r.id ? {borderColor:r.color, background:`rgba(${hexToRgb(r.color)},0.08)`} : {})}}
            >
              <div style={{fontSize:20}}>{r.icon}</div>
              <div style={{fontSize:11,fontWeight:700,color:role===r.id?r.color:'var(--text-2)'}}>{r.label}</div>
            </div>
          ))}
        </div>

        <div style={S.divider}/>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div style={S.formGroup}>
            <label style={S.label}>EMAIL</label>
            <input style={S.input} type="email" value={email} onChange={e=>setEmail(e.target.value)} required/>
          </div>
          <div style={S.formGroup}>
            <label style={S.label}>PASSWORD</label>
            <input style={S.input} type="password" value={password} onChange={e=>setPassword(e.target.value)} required/>
          </div>

          {err && <div style={S.errBox}>{err}</div>}

          <button type="submit" disabled={loading}
            style={{...S.btn, background:`linear-gradient(135deg,${active.color},${active.color}cc)`, opacity:loading?0.7:1}}>
            {loading ? '⏳ Authenticating…' : `Sign in as ${active.label}`}
          </button>
        </form>

        {/* Demo hint */}
        <div style={S.demoHint}>
          <div style={{fontSize:11,color:'var(--text-3)',marginBottom:4}}>🔑 DEMO CREDENTIALS</div>
          <div style={{fontSize:12,color:'var(--text-2)',fontFamily:'JetBrains Mono,monospace'}}>
            {email} · {password}
          </div>
        </div>

        <div style={{textAlign:'center',fontSize:11,color:'var(--text-3)',marginTop:16}}>
          Sri Venkateswara College of Engineering · EduPredict v2.0
        </div>
      </div>
    </div>
  );
}

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1,3),16), g=parseInt(hex.slice(3,5),16), b=parseInt(hex.slice(5,7),16);
  return `${r},${g},${b}`;
}

const S = {
  page:    { minHeight:'100vh', background:'var(--bg-void)', display:'flex', alignItems:'center', justifyContent:'center', padding:20, position:'relative', overflow:'hidden' },
  grid:    { position:'fixed', inset:0, backgroundImage:'linear-gradient(rgba(0,212,255,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,0.03) 1px,transparent 1px)', backgroundSize:'40px 40px', pointerEvents:'none' },
  card:    { width:'100%', maxWidth:460, background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:24, padding:'32px 32px 24px', position:'relative', zIndex:1, animation:'fadeUp 0.4s ease' },
  header:  { marginBottom:28 },
  logoRow: { display:'flex', alignItems:'center', gap:14 },
  logoIcon:{ width:44, height:44, borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 },
  logoText:{ fontSize:22, fontWeight:800, letterSpacing:-0.5 },
  logoSub: { fontSize:11, color:'var(--text-3)', marginTop:2 },
  roleGrid:{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr', gap:8, marginBottom:20 },
  roleCard:{ background:'var(--bg-surface)', border:'1px solid var(--border)', borderRadius:12, padding:'12px 8px', textAlign:'center', cursor:'pointer', transition:'all .2s', display:'flex', flexDirection:'column', alignItems:'center', gap:6 },
  divider: { height:1, background:'var(--border)', marginBottom:20 },
  formGroup:{ marginBottom:16 },
  label:   { fontSize:10, fontWeight:700, color:'var(--text-3)', letterSpacing:1, textTransform:'uppercase', display:'block', marginBottom:6 },
  input:   { width:'100%', background:'var(--bg-surface)', border:'1px solid var(--border)', borderRadius:10, padding:'11px 14px', fontSize:13, color:'var(--text-1)', transition:'border-color .2s' },
  errBox:  { background:'rgba(255,85,119,0.1)', border:'1px solid rgba(255,85,119,0.3)', borderRadius:8, padding:'10px 14px', fontSize:12, color:'#ff5577', marginBottom:14 },
  btn:     { width:'100%', color:'#001a26', fontWeight:700, fontSize:14, padding:'13px', borderRadius:12, marginTop:4, transition:'all .2s' },
  demoHint:{ background:'var(--bg-surface)', border:'1px solid var(--border)', borderRadius:10, padding:'12px 14px', marginTop:20, textAlign:'center' },
};
