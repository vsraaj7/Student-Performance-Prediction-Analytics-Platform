import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import { GradeDonut, PerformanceTrendChart } from '../components/Charts';

const names = ['Priya V','Arun K','Sneha R','Karthik M','Divya S','Bharath S','Rajan S','Meena I','Vijay A','Lakshmi P','Rahul T','Anitha N','Suresh B','Kavya M','Deepak R','Nithya J','Kiran S','Pooja L','Arjun D','Shalini P'];

const MOCK_STUDENTS = names.map((name, i) => {
  const cgpa = parseFloat((Math.random() * 3 + 6).toFixed(2));
  const att  = parseFloat((Math.random() * 30 + 65).toFixed(1));
  const risk = i < 3 ? 'HIGH' : i < 8 ? 'MEDIUM' : 'LOW';
  const grade = ['A+','A','B+','B','C'][i % 5];
  return { id: 'STU' + String(i+1).padStart(3,'0'), name, roll: '21CS' + String(i+1).padStart(3,'0'), cgpa, att, risk, grade };
});

const MOCK_GRADE_DIST = [
  {grade:'O',value:8},{grade:'A+',value:15},{grade:'A',value:25},
  {grade:'B+',value:22},{grade:'B',value:18},{grade:'C',value:10},{grade:'F',value:2},
];
const MOCK_TREND = [
  {month:'Aug',avg:7.45},{month:'Sep',avg:7.52},{month:'Oct',avg:7.60},
  {month:'Nov',avg:7.68},{month:'Dec',avg:7.75},
];

export default function FacultyDashboard() {
  const [page,   setPage]   = useState('dashboard');
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const filtered = MOCK_STUDENTS.filter(s => {
    const matchRisk   = filter === 'ALL' || s.risk === filter;
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) || s.roll.includes(search);
    return matchRisk && matchSearch;
  });

  return (
    <div style={{display:'flex'}}>
      <Sidebar active={page} onNavigate={setPage}/>
      <main style={S.main}>

        {page === 'dashboard' && (
          <div className="fade-up">
            <div style={S.topbar}>
              <div>
                <div style={S.pageTitle}>Faculty <span style={{color:'#00e896'}}>Overview</span></div>
                <div style={S.pageSub}>CSE Dept · Sem 5</div>
              </div>
            </div>

            <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginBottom:24}}>
              {[
                {l:'Total Students', v:'120',  c:'#00e896', s:'Active this semester'},
                {l:'Class Avg CGPA', v:'7.68', c:'#00d4ff', s:'+0.08 from last sem'},
                {l:'At-Risk Students',v:'7',   c:'#ff5577', s:'Immediate attention'},
                {l:'Pass Rate',      v:'94%',  c:'#ffc846', s:'Above 5.0 CGPA'},
              ].map(s => (
                <div key={s.l} style={S.statCard}>
                  <div style={S.statLabel}>{s.l}</div>
                  <div style={{fontSize:32,fontWeight:800,color:s.c}}>{s.v}</div>
                  <div style={{fontSize:11,color:'var(--text-3)',marginTop:4}}>{s.s}</div>
                </div>
              ))}
            </div>

            <div style={{display:'grid',gridTemplateColumns:'1fr 300px',gap:20,marginBottom:24}}>
              <div style={S.card}>
                <div style={S.cardTitle}>Performance Trend</div>
                <PerformanceTrendChart data={MOCK_TREND}/>
              </div>
              <div style={S.card}>
                <div style={S.cardTitle}>Grade Distribution</div>
                <GradeDonut data={MOCK_GRADE_DIST}/>
              </div>
            </div>

            <div style={S.card}>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:16}}>
                <div style={S.cardTitle}>At-Risk Students</div>
                <button style={S.btnPrimary} onClick={() => setPage('students')}>View All →</button>
              </div>
              <table style={{width:'100%',borderCollapse:'collapse'}}>
                <thead>
                  <tr style={{fontSize:10,color:'var(--text-3)',fontWeight:700,textTransform:'uppercase'}}>
                    {['Student','Roll No','CGPA','Attendance','Risk','Grade'].map(h => (
                      <th key={h} style={{padding:'8px 12px',textAlign:'left',borderBottom:'1px solid var(--border)'}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {MOCK_STUDENTS.filter(s => s.risk === 'HIGH').map(s => (
                    <tr key={s.id} style={{fontSize:12,borderBottom:'1px solid var(--border)'}}>
                      <td style={{padding:'10px 12px',fontWeight:500}}>{s.name}</td>
                      <td style={{padding:'10px 12px',fontFamily:'JetBrains Mono,monospace',color:'var(--text-3)'}}>{s.roll}</td>
                      <td style={{padding:'10px 12px',fontWeight:700,color:s.cgpa < 6 ? '#ff5577' : s.cgpa < 7 ? '#ffc846' : '#00e896'}}>{s.cgpa}</td>
                      <td style={{padding:'10px 12px',color:s.att < 75 ? '#ff5577' : 'var(--text-2)'}}>{s.att}%</td>
                      <td style={{padding:'10px 12px'}}>
                        <span style={{fontSize:10,fontWeight:700,padding:'3px 8px',borderRadius:20,background:'rgba(255,85,119,0.15)',color:'#ff5577'}}>{s.risk}</span>
                      </td>
                      <td style={{padding:'10px 12px',color:'#ffc846',fontWeight:700}}>{s.grade}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {page === 'students' && (
          <div className="fade-up">
            <div style={S.topbar}>
              <div style={S.pageTitle}>My <span style={{color:'#00e896'}}>Students</span></div>
            </div>
            <div style={{display:'flex',gap:12,marginBottom:20,flexWrap:'wrap'}}>
              <input style={{...S.fInput,flex:1,minWidth:200}} placeholder="Search by name or roll..."
                value={search} onChange={e => setSearch(e.target.value)}/>
              {['ALL','HIGH','MEDIUM','LOW'].map(f => (
                <button key={f} onClick={() => setFilter(f)} style={{
                  padding:'9px 16px',borderRadius:10,border:'1px solid',fontSize:12,fontWeight:600,cursor:'pointer',
                  background: filter === f ? 'rgba(0,232,150,0.1)' : 'var(--bg-surface)',
                  borderColor: filter === f ? '#00e896' : 'var(--border)',
                  color: filter === f ? '#00e896' : 'var(--text-2)',
                }}>{f} Risk</button>
              ))}
            </div>
            <div style={S.card}>
              <table style={{width:'100%',borderCollapse:'collapse'}}>
                <thead>
                  <tr style={{fontSize:10,color:'var(--text-3)',fontWeight:700,textTransform:'uppercase'}}>
                    {['#','Student','Roll','CGPA','Attendance','Risk','Grade'].map(h => (
                      <th key={h} style={{padding:'10px 12px',textAlign:'left',borderBottom:'1px solid var(--border)'}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s, i) => (
                    <tr key={s.id} style={{borderBottom:'1px solid var(--border)',fontSize:12}}>
                      <td style={{padding:'10px 12px',color:'var(--text-3)'}}>{i+1}</td>
                      <td style={{padding:'10px 12px',fontWeight:600}}>{s.name}</td>
                      <td style={{padding:'10px 12px',fontFamily:'JetBrains Mono,monospace',color:'var(--text-3)'}}>{s.roll}</td>
                      <td style={{padding:'10px 12px',fontWeight:700,color:s.cgpa >= 8 ? '#00e896' : s.cgpa >= 6 ? '#ffc846' : '#ff5577'}}>{s.cgpa}</td>
                      <td style={{padding:'10px 12px',color:s.att < 75 ? '#ff5577' : 'var(--text-2)'}}>{s.att}%</td>
                      <td style={{padding:'10px 12px'}}>
                        <span style={{fontSize:10,fontWeight:700,padding:'3px 8px',borderRadius:20,
                          background: s.risk === 'HIGH' ? 'rgba(255,85,119,0.15)' : s.risk === 'MEDIUM' ? 'rgba(255,200,70,0.15)' : 'rgba(0,232,150,0.15)',
                          color: s.risk === 'HIGH' ? '#ff5577' : s.risk === 'MEDIUM' ? '#ffc846' : '#00e896'
                        }}>{s.risk}</span>
                      </td>
                      <td style={{padding:'10px 12px',fontWeight:700,color:'#a78bfa'}}>{s.grade}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

const S = {
  main:      {marginLeft:256,minHeight:'100vh',padding:32,background:'var(--bg-void)'},
  topbar:    {display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:28},
  pageTitle: {fontSize:26,fontWeight:800,letterSpacing:-0.5},
  pageSub:   {fontSize:12,color:'var(--text-3)',marginTop:4},
  statCard:  {background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:16,padding:20},
  statLabel: {fontSize:11,color:'var(--text-3)',fontWeight:700,letterSpacing:1,textTransform:'uppercase',marginBottom:8},
  card:      {background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:20,padding:24,marginBottom:20},
  cardTitle: {fontSize:15,fontWeight:700,marginBottom:16},
  btnPrimary:{display:'inline-flex',alignItems:'center',gap:8,padding:'9px 16px',borderRadius:10,background:'linear-gradient(135deg,#00e896,#00cc7a)',color:'#001a14',fontSize:12,fontWeight:700,cursor:'pointer',border:'none'},
  fInput:    {background:'var(--bg-surface)',border:'1px solid var(--border)',borderRadius:8,padding:'10px 12px',fontSize:13,color:'var(--text-1)'},
};
