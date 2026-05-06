import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const ROLE_MENUS = {
  student: [
    { icon:'⬡', label:'Dashboard',     id:'dashboard' },
    { icon:'🧠', label:'AI Prediction', id:'predict',  badge:'NEW' },
    { icon:'📊', label:'Analytics',     id:'analytics' },
    { icon:'📚', label:'Subjects',      id:'subjects' },
    { icon:'🔔', label:'Alerts',        id:'alerts',   badge:'3' },
    { icon:'🏆', label:'Rankings',      id:'leaderboard' },
    { icon:'📋', label:'Report',        id:'report' },
  ],
  faculty: [
    { icon:'⬡', label:'Overview',      id:'dashboard' },
    { icon:'👥', label:'My Students',   id:'students' },
    { icon:'⚠️', label:'At-Risk',       id:'atrisk',   badge:'7' },
    { icon:'📊', label:'Analytics',     id:'analytics' },
    { icon:'🧠', label:'Bulk Predict',  id:'bulk' },
    { icon:'📋', label:'Reports',       id:'reports' },
  ],
  hod: [
    { icon:'⬡', label:'Department',    id:'dashboard' },
    { icon:'📊', label:'Analytics',     id:'analytics' },
    { icon:'🏫', label:'All Batches',   id:'batches' },
    { icon:'👨‍🏫', label:'Faculty',       id:'faculty' },
    { icon:'📈', label:'Trends',        id:'trends' },
    { icon:'📋', label:'Reports',       id:'reports' },
  ],
  admin: [
    { icon:'⬡', label:'System',        id:'dashboard' },
    { icon:'🧠', label:'ML Models',     id:'ml' },
    { icon:'🏫', label:'Departments',   id:'departments' },
    { icon:'👥', label:'All Students',  id:'students' },
    { icon:'👨‍🏫', label:'Faculty',       id:'faculty' },
    { icon:'📊', label:'Analytics',     id:'analytics' },
    { icon:'⚙️', label:'Settings',      id:'settings' },
  ],
};

const ROLE_COLORS = {
  student:'#00d4ff', faculty:'#00e896', hod:'#ffc846', admin:'#a78bfa'
};
const ROLE_ICONS = {
  student:'🎓', faculty:'📚', hod:'🏛️', admin:'⚙️'
};

export default function Sidebar({ active, onNavigate }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const color = ROLE_COLORS[user?.role] || '#00d4ff';
  const menu  = ROLE_MENUS[user?.role]  || [];

  const handleLogout = () => {
    logout();
    nav('/login');
  };

  return (
    <aside style={S.sidebar}>
      {/* Logo */}
      <div style={S.logo}>
        <div style={{...S.logoBadge, borderColor:`${color}44`}}>
          <div style={{...S.logoIcon, background:`linear-gradient(135deg,${color},#a78bfa)`}}>🎓</div>
          <div>
            <div style={S.logoText}>Edu<span style={{color}}>Predict</span></div>
            <div style={S.logoVersion}>AI v2.0</div>
          </div>
        </div>
      </div>

      {/* User */}
      <div style={S.userBox}>
        <div style={{...S.avatar, border:`2px solid ${color}`, boxShadow:`0 0 16px ${color}44`}}>
          {ROLE_ICONS[user?.role]}
        </div>
        <div style={{flex:1,minWidth:0}}>
          <div style={S.userName}>{user?.name}</div>
          <div style={S.userRole}>{user?.id}</div>
        </div>
        <div style={{...S.rolePill, background:`${color}22`, color, border:`1px solid ${color}44`}}>
          {user?.role?.toUpperCase()}
        </div>
      </div>

      {/* Navigation */}
      <nav style={{flex:1,overflowY:'auto',padding:'8px 0'}}>
        <div style={S.sectionLabel}>NAVIGATION</div>
        {menu.map(item => (
          <div key={item.id}
            onClick={() => onNavigate(item.id)}
            style={{
              ...S.navItem,
              ...(active===item.id ? {...S.navActive, color, borderLeftColor:color, background:`linear-gradient(90deg,${color}14,transparent)`} : {})
            }}
          >
            <span style={S.navIcon}>{item.icon}</span>
            <span style={{flex:1}}>{item.label}</span>
            {item.badge && (
              <span style={{...S.badge, background:item.badge==='NEW'?`${color}33`:'rgba(255,85,119,0.2)', color:item.badge==='NEW'?color:'#ff5577'}}>
                {item.badge}
              </span>
            )}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div style={S.footer}>
        <div style={S.deptBox}>
          <div style={{fontSize:10,color:'var(--text-3)',marginBottom:2}}>INSTITUTION</div>
          <div style={{fontSize:11,fontWeight:600,color:'var(--text-2)'}}>SVCE · Tamil Nadu</div>
        </div>
        <button onClick={handleLogout} style={S.logoutBtn}>
          🚪 Sign Out
        </button>
      </div>
    </aside>
  );
}

const S = {
  sidebar:     { width:256,minHeight:'100vh',background:'var(--bg-deep)',borderRight:'1px solid var(--border)',display:'flex',flexDirection:'column',position:'fixed',left:0,top:0,bottom:0,zIndex:100 },
  logo:        { padding:'24px 20px 16px',borderBottom:'1px solid var(--border)' },
  logoBadge:   { display:'inline-flex',alignItems:'center',gap:10,background:'rgba(0,212,255,0.06)',border:'1px solid',borderRadius:12,padding:'8px 12px' },
  logoIcon:    { width:32,height:32,borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center',fontSize:16 },
  logoText:    { fontSize:15,fontWeight:800,letterSpacing:-0.3 },
  logoVersion: { fontSize:9,color:'var(--text-3)',fontWeight:600 },
  userBox:     { padding:'16px 20px',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',gap:10 },
  avatar:      { width:40,height:40,borderRadius:'50%',background:'linear-gradient(135deg,#667eea,#764ba2)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,flexShrink:0 },
  userName:    { fontSize:13,fontWeight:600,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis' },
  userRole:    { fontSize:10,color:'var(--text-3)',fontFamily:'JetBrains Mono,monospace',marginTop:1 },
  rolePill:    { fontSize:9,fontWeight:700,padding:'3px 7px',borderRadius:20,flexShrink:0 },
  sectionLabel:{ fontSize:9,letterSpacing:1.5,color:'var(--text-3)',fontWeight:700,padding:'12px 20px 6px',textTransform:'uppercase' },
  navItem:     { display:'flex',alignItems:'center',gap:10,padding:'9px 20px',cursor:'pointer',transition:'all .2s',fontSize:13,fontWeight:500,color:'var(--text-2)',borderLeft:'3px solid transparent' },
  navActive:   { fontWeight:600 },
  navIcon:     { fontSize:15,width:18,textAlign:'center' },
  badge:       { fontSize:9,fontWeight:700,padding:'2px 7px',borderRadius:10 },
  footer:      { padding:'16px 20px',borderTop:'1px solid var(--border)' },
  deptBox:     { background:'var(--bg-surface)',borderRadius:10,padding:'10px 12px',marginBottom:10 },
  logoutBtn:   { width:'100%',background:'rgba(255,85,119,0.1)',border:'1px solid rgba(255,85,119,0.2)',color:'#ff5577',borderRadius:10,padding:'9px',fontSize:12,fontWeight:600,transition:'all .2s' },
};
