import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import { SemesterComparisonChart, GradeDonut, PerformanceTrendChart, SubjectRadarChart } from '../components/Charts';

const DEPT_STATS = [
  { dept:'CSE',  students:480, avgCgpa:7.92, passRate:94.2, atRisk:28, faculty:22, color:'#00d4ff' },
  { dept:'ECE',  students:420, avgCgpa:7.74, passRate:92.1, atRisk:35, faculty:19, color:'#00e896' },
  { dept:'MECH', students:360, avgCgpa:7.51, passRate:89.8, atRisk:42, faculty:17, color:'#ffc846' },
  { dept:'EEE',  students:300, avgCgpa:7.65, passRate:91.3, atRisk:31, faculty:14, color:'#a78bfa' },
];

const SEM_DATA = [1,2,3,4,5,6,7,8].map(s=>({
  semester:s, yours:+(7.4+s*0.09).toFixed(2), average:+(7.1+s*0.07).toFixed(2)
}));

const GRADE_DIST = [
  {grade:'O',value:42},{grade:'A+',value:78},{grade:'A',value:120},
  {grade:'B+',value:105},{grade:'B',value:88},{grade:'C',value:32},{grade:'F',value:15},
];

const FACULTY_LIST = [
  {name:'Dr. Priya Venkatesh',  subject:'Data Structures',   students:60, passRate:96.2, rating:4.8},
  {name:'Prof. Arun Kumar',     subject:'Operating Systems', students:60, passRate:88.4, rating:4.3},
  {name:'Dr. Meena Selvan',     subject:'DBMS',              students:60, passRate:93.1, rating:4.6},
  {name:'Prof. Rajan T',        subject:'Computer Networks', students:60, passRate:84.7, rating:4.1},
  {name:'Dr. Kavitha S',        subject:'Mathematics V',     students:60, passRate:91.5, rating:4.5},
];

export default function HODDashboard() {
  const [page, setPage] = useState('dashboard');

  return (
    <div style={{display:'flex'}}>
      <Sidebar active={page} onNavigate={setPage}/>
      <main style={S.main}>

        {/* ── DEPARTMENT OVERVIEW ── */}
        {page==='dashboard' && (
          <div className="fade-up">
            <div style={S.topbar}>
              <div>
                <div style={S.pageTitle}>Department <span style={{color:'#ffc846'}}>Intelligence</span></div>
                <div style={S.pageSub}>HOD View · CSE Department · 2024-25</div>
              </div>
              <div style={{display:'flex',gap:10}}>
                <div style={S.kpiPill}>🏆 Rank <strong style={{color:'#ffc846'}}>#1</strong> / 6 Depts</div>
                <div style={S.kpiPill}>🎓 Placement <strong style={{color:'#00e896'}}>94.5%</strong></div>
              </div>
            </div>

            {/* KPI Stats */}
            <div style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:16,marginBottom:24}}>
              {[
                {l:'Total Students', v:'480',  c:'#ffc846', s:'4 batches active'},
                {l:'Avg CGPA',       v:'7.92', c:'#00d4ff', s:'↑ +0.12 from last year'},
                {l:'Pass Rate',      v:'94.2%',c:'#00e896', s:'Highest in college'},
                {l:'Faculty Count',  v:'22',   c:'#a78bfa', s:'16 PhD qualified'},
                {l:'At-Risk',        v:'28',   c:'#ff5577', s:'Action required'},
              ].map(s=>(
                <div key={s.l} style={S.statCard}>
                  <div style={S.statLabel}>{s.l}</div>
                  <div style={{fontSize:28,fontWeight:800,color:s.c}}>{s.v}</div>
                  <div style={{fontSize:10,color:'var(--text-3)',marginTop:4}}>{s.s}</div>
                </div>
              ))}
            </div>

            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20,marginBottom:24}}>
              <div style={S.card}>
                <div style={S.cardTitle}>Semester CGPA Trend · CSE</div>
                <SemesterComparisonChart data={SEM_DATA}/>
              </div>
              <div style={S.card}>
                <div style={S.cardTitle}>Grade Distribution · All Semesters</div>
                <GradeDonut data={GRADE_DIST}/>
              </div>
            </div>

            {/* Department Comparison */}
            <div style={S.card}>
              <div style={S.cardTitle}>Department Benchmarking</div>
              <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16}}>
                {DEPT_STATS.map(d=>(
                  <div key={d.dept} style={{...S.deptCard, border:`1px solid ${d.color}33`, background:`${d.color}08`}}>
                    <div style={{fontSize:22,fontWeight:800,color:d.color,marginBottom:4}}>{d.dept}</div>
                    <div style={{fontSize:11,color:'var(--text-3)',marginBottom:12}}>{d.students} students · {d.faculty} faculty</div>
                    <div style={S.metricRow}><span style={{color:'var(--text-3)'}}>Avg CGPA</span><span style={{color:d.color,fontWeight:700}}>{d.avgCgpa}</span></div>
                    <div style={S.metricRow}><span style={{color:'var(--text-3)'}}>Pass Rate</span><span style={{color:'#00e896',fontWeight:700}}>{d.passRate}%</span></div>
                    <div style={S.metricRow}><span style={{color:'var(--text-3)'}}>At-Risk</span><span style={{color:'#ff5577',fontWeight:700}}>{d.atRisk}</span></div>
                    <div style={{marginTop:12,height:4,background:'var(--bg-surface)',borderRadius:10}}>
                      <div style={{width:`${d.avgCgpa*10}%`,height:'100%',borderRadius:10,background:d.color}}/>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── FACULTY ── */}
        {page==='faculty' && (
          <div className="fade-up">
            <div style={S.topbar}>
              <div style={S.pageTitle}>Faculty <span style={{color:'#ffc846'}}>Performance</span></div>
            </div>
            <div style={S.card}>
              <table style={{width:'100%',borderCollapse:'collapse'}}>
                <thead>
                  <tr style={{fontSize:10,color:'var(--text-3)',fontWeight:700,textTransform:'uppercase'}}>
                    {['Faculty','Subject','Students','Pass Rate','Rating','Status'].map(h=>(
                      <th key={h} style={{padding:'10px 12px',textAlign:'left',borderBottom:'1px solid var(--border)'}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {FACULTY_LIST.map((f,i)=>(
                    <tr key={i} style={{borderBottom:'1px solid var(--border)',fontSize:12}}>
                      <td style={{padding:'14px 12px',fontWeight:600}}>{f.name}</td>
                      <td style={{padding:'14px 12px',color:'var(--text-2)'}}>{f.subject}</td>
                      <td style={{padding:'14px 12px',color:'var(--text-2)'}}>{f.students}</td>
                      <td style={{padding:'14px 12px',fontWeight:700,color:f.passRate>=90?'#00e896':f.passRate>=80?'#ffc846':'#ff5577'}}>{f.passRate}%</td>
                      <td style={{padding:'14px 12px'}}>
                        <div style={{display:'flex',alignItems:'center',gap:4}}>
                          <span style={{color:'#ffc846'}}>★</span>
                          <span style={{fontWeight:700}}>{f.rating}</span>
                        </div>
                      </td>
                      <td style={{padding:'14px 12px'}}>
                        <span style={{fontSize:10,fontWeight:700,padding:'3px 8px',borderRadius:20,
                          background:f.passRate>=90?'rgba(0,232,150,0.15)':'rgba(255,200,70,0.15)',
                          color:f.passRate>=90?'#00e896':'#ffc846'}}>
                          {f.passRate>=90?'Excellent':'Good'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── ANALYTICS ── */}
        {page==='analytics' && (
          <div className="fade-up">
            <div style={S.topbar}><div style={S.pageTitle}>Department <span style={{color:'#ffc846'}}>Analytics</span></div></div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
              <div style={S.card}>
                <div style={S.cardTitle}>8-Semester CGPA Trend</div>
                <SemesterComparisonChart data={SEM_DATA}/>
              </div>
              <div style={S.card}>
                <div style={S.cardTitle}>Overall Grade Split</div>
                <GradeDonut data={GRADE_DIST}/>
              </div>
              <div style={{...S.card,gridColumn:'1/-1'}}>
                <div style={S.cardTitle}>Subject-wise Performance Radar</div>
                <SubjectRadarChart data={[
                  {subject:'DSA',score:82,batchAvg:74},{subject:'OS',score:71,batchAvg:70},
                  {subject:'DBMS',score:85,batchAvg:72},{subject:'CN',score:68,batchAvg:65},
                  {subject:'Math',score:75,batchAvg:68},{subject:'Ethics',score:91,batchAvg:80},
                ]}/>
              </div>
            </div>
          </div>
        )}

        {/* ── TRENDS ── */}
        {page==='trends' && (
          <div className="fade-up">
            <div style={S.topbar}><div style={S.pageTitle}>Historical <span style={{color:'#ffc846'}}>Trends</span></div></div>
            <div style={S.card}>
              <div style={S.cardTitle}>5-Year CGPA Performance Trend</div>
              <PerformanceTrendChart data={[
                {month:'2020',avg:7.42},{month:'2021',avg:7.55},{month:'2022',avg:7.63},
                {month:'2023',avg:7.78},{month:'2024',avg:7.92},
              ]}/>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:20,marginTop:20}}>
              {[
                {year:'2020-21', cgpa:'7.42', pass:'89.1%', placements:'82%'},
                {year:'2021-22', cgpa:'7.55', pass:'91.3%', placements:'87%'},
                {year:'2022-23', cgpa:'7.63', pass:'92.8%', placements:'90%'},
                {year:'2023-24', cgpa:'7.78', pass:'93.5%', placements:'93%'},
                {year:'2024-25', cgpa:'7.92', pass:'94.2%', placements:'94.5%'},
              ].map(y=>(
                <div key={y.year} style={S.deptCard}>
                  <div style={{fontSize:14,fontWeight:700,color:'#ffc846',marginBottom:10}}>{y.year}</div>
                  <div style={S.metricRow}><span style={{color:'var(--text-3)'}}>Avg CGPA</span><span style={{color:'#00d4ff',fontWeight:700}}>{y.cgpa}</span></div>
                  <div style={S.metricRow}><span style={{color:'var(--text-3)'}}>Pass Rate</span><span style={{color:'#00e896',fontWeight:700}}>{y.pass}</span></div>
                  <div style={S.metricRow}><span style={{color:'var(--text-3)'}}>Placements</span><span style={{color:'#a78bfa',fontWeight:700}}>{y.placements}</span></div>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

const S = {
  main:      { marginLeft:256,minHeight:'100vh',padding:32,background:'var(--bg-void)' },
  topbar:    { display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:28 },
  pageTitle: { fontSize:26,fontWeight:800,letterSpacing:-0.5 },
  pageSub:   { fontSize:12,color:'var(--text-3)',marginTop:4 },
  kpiPill:   { background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:10,padding:'8px 14px',fontSize:12,color:'var(--text-2)' },
  statCard:  { background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:16,padding:20 },
  statLabel: { fontSize:11,color:'var(--text-3)',fontWeight:700,letterSpacing:1,textTransform:'uppercase',marginBottom:8 },
  card:      { background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:20,padding:24,marginBottom:20 },
  cardTitle: { fontSize:15,fontWeight:700,marginBottom:16 },
  deptCard:  { background:'var(--bg-surface)',border:'1px solid var(--border)',borderRadius:14,padding:18 },
  metricRow: { display:'flex',justifyContent:'space-between',fontSize:12,marginBottom:8 },
};
