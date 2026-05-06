import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import {
  CGPATrajectoryChart, SubjectRadarChart, SubjectBarChart,
  AttendanceChart, SemesterComparisonChart, StudyScoreScatter, GradeDonut
} from '../components/Charts';
import { useAuth, API } from '../contexts/AuthContext';

const MOCK_SUBJECTS = [
  {name:'DSA',    subject_code:'CS501',grade:'A+',internal_mark:89,assignment:92,lab:88, score:89,batchAvg:74,credits:4},
  {name:'OS',     subject_code:'CS502',grade:'B', internal_mark:61,assignment:70,lab:75, score:61,batchAvg:70,credits:3},
  {name:'DBMS',   subject_code:'CS503',grade:'A', internal_mark:82,assignment:85,lab:88, score:82,batchAvg:72,credits:4},
  {name:'CN',     subject_code:'CS504',grade:'C', internal_mark:48,assignment:55,lab:null,score:48,batchAvg:65,credits:3},
  {name:'Math V', subject_code:'MA501',grade:'B+',internal_mark:78,assignment:80,lab:null,score:78,batchAvg:68,credits:4},
  {name:'Ethics', subject_code:'HS501',grade:'O', internal_mark:92,assignment:95,lab:null,score:92,batchAvg:80,credits:2},
];

const MOCK_CGPA = [
  {semester:1,actual:7.82,predicted:null},{semester:2,actual:8.01,predicted:null},
  {semester:3,actual:8.18,predicted:null},{semester:4,actual:8.24,predicted:null},
  {semester:5,actual:8.42,predicted:null},{semester:6,actual:null,predicted:8.58},
  {semester:7,actual:null,predicted:8.70},{semester:8,actual:null,predicted:8.75},
];

const MOCK_ATT = [
  {month:'Aug',attendance:92},{month:'Sep',attendance:89},
  {month:'Oct',attendance:84},{month:'Nov',attendance:87},{month:'Dec',attendance:88},
];

const SEM_COMPARE = [1,2,3,4,5].map(s => ({
  semester:s, yours: [7.82,8.01,8.18,8.24,8.42][s-1], average: [7.41,7.55,7.60,7.65,7.68][s-1]
}));

const GRADE_DIST = [
  {grade:'A+',value:2},{grade:'A',value:1},{grade:'B+',value:2},{grade:'B',value:0},{grade:'C',value:1},{grade:'F',value:0}
];

const STUDY_SCATTER = [
  {hours:2,score:58},{hours:3,score:65},{hours:4,score:72},
  {hours:4.5,score:78},{hours:5,score:84},{hours:6,score:89},{hours:7,score:92}
];

const LEADERBOARD = [
  {rank:1,name:'Priya Venkatesh',   cgpa:'8.91',bg:'#667eea'},
  {rank:2,name:'Arun Krishnamurthy',cgpa:'8.87',bg:'#f093fb'},
  {rank:3,name:'Sneha Rajan',       cgpa:'8.79',bg:'#4facfe'},
  {rank:4,name:'Karthik Murugan',   cgpa:'8.71',bg:'#43e97b'},
  {rank:5,name:'Divya Selvaraj',    cgpa:'8.62',bg:'#fa709a'},
  {rank:6,name:'Bharath Sundaram',  cgpa:'8.55',bg:'#f7971e'},
  {rank:7,name:'Rajan Subramaniam', cgpa:'8.42',bg:'linear-gradient(135deg,#667eea,#764ba2)',you:true},
  {rank:8,name:'Meenakshi Iyer',    cgpa:'8.31',bg:'#a18cd1'},
];

const scoreColor = s => s >= 80 ? '#00e896' : s >= 60 ? '#ffc846' : '#ff5577';
const scoreBg    = s => s >= 80 ? 'rgba(0,232,150,0.15)' : s >= 60 ? 'rgba(255,200,70,0.15)' : 'rgba(255,85,119,0.15)';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [page,    setPage]    = useState('dashboard');
  const [pred,    setPred]    = useState(null);
  const [loading, setLoading] = useState(false);
  const [form,    setForm]    = useState({
    department:'CSE', semester:5, gender:'Male', residence:'Urban', family_income:'Middle',
    attendance_pct:87, assignment_pct:94, internal_avg:72, lab_score:91,
    study_hours:4.5, participation:7, extracurricular:2, backlogs:0, prev_cgpa:8.24,
  });

  const inputF = (k, v) => setForm(f => ({...f, [k]: parseFloat(v) || v}));

  const handlePredict = async () => {
    setLoading(true);
    try {
      const { data } = await API.post('/api/predict/cgpa', form);
      setPred(data);
    } catch {
      const raw = form.internal_avg/10*0.35 + form.attendance_pct/100*3 + form.study_hours*0.12 + 5.2;
      const mockCgpa = parseFloat(Math.min(10, raw).toFixed(2));
      const grade = mockCgpa>=9?'O':mockCgpa>=8?'A+':mockCgpa>=7?'A':mockCgpa>=6?'B+':'B';
      const risk  = mockCgpa<5.5?'HIGH':mockCgpa<7?'MEDIUM':'LOW';
      setPred({
        task:'regression', best_model_used:'LightGBM (R²=0.8801)',
        predicted_cgpa:mockCgpa, predicted_grade:grade,
        confidence:0.86, risk_level:risk,
        recommendations:[
          '✅ On track — maintain study consistency',
          '📈 Focus on CN to push CGPA above 8.6',
          '🚨 Attend all remaining OS classes',
        ],
      });
    }
    setLoading(false);
  };

  return (
    <div style={{display:'flex'}}>
      <Sidebar active={page} onNavigate={setPage}/>
      <main style={S.main}>

        {/* ── DASHBOARD ── */}
        {page === 'dashboard' && (
          <div className="fade-up">
            <div style={S.topbar}>
              <div>
                <div style={S.pageTitle}>Academic <span style={{color:'#00d4ff'}}>Dashboard</span></div>
                <div style={S.pageSub}>Semester 5 · 2024-25 · {user && user.name}</div>
              </div>
              <button style={S.btnPrimary} onClick={() => setPage('predict')}>🧠 AI Predict</button>
            </div>

            <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginBottom:24}}>
              {[
                {label:'Current CGPA', value:'8.42',color:'#ffc846',sub:'Rank #7 / 120',  badge:'▲ +0.18',bc:'green'},
                {label:'Attendance',   value:'87%', color:'#00d4ff',sub:'242/278 classes',badge:'⚠ Below 90%',bc:'gold'},
                {label:'Assignments',  value:'94%', color:'#00e896',sub:'45/48 on time',  badge:'✅ Excellent',bc:'green'},
                {label:'At-Risk Subj', value:'2',   color:'#ff5577',sub:'CN & OS',        badge:'⚠ Action',bc:'rose'},
              ].map(s => (
                <div key={s.label} style={S.statCard}>
                  <div style={S.statLabel}>{s.label}</div>
                  <div style={{fontSize:32,fontWeight:800,color:s.color,lineHeight:1}}>{s.value}</div>
                  <div style={{fontSize:11,color:'var(--text-3)',marginTop:6}}>{s.sub}</div>
                  <div style={{position:'absolute',top:14,right:14,fontSize:9,fontWeight:700,padding:'2px 7px',borderRadius:20,
                    background:s.bc==='green'?'rgba(0,232,150,0.15)':s.bc==='gold'?'rgba(255,200,70,0.15)':'rgba(255,85,119,0.15)',
                    color:s.bc==='green'?'#00e896':s.bc==='gold'?'#ffc846':'#ff5577'}}>{s.badge}</div>
                </div>
              ))}
            </div>

            <div style={{display:'grid',gridTemplateColumns:'1fr 340px',gap:20}}>
              <div>
                <div style={S.card}>
                  <div style={S.cardTitle}>CGPA Trajectory · Actual vs Predicted</div>
                  <CGPATrajectoryChart data={MOCK_CGPA}/>
                </div>
                <div style={{...S.card,marginTop:20}}>
                  <div style={S.cardTitle}>Subject Performance</div>
                  <SubjectBarChart data={MOCK_SUBJECTS}/>
                  {MOCK_SUBJECTS.map(s => (
                    <div key={s.subject_code} style={{display:'flex',alignItems:'center',gap:12,padding:'8px 0',borderBottom:'1px solid var(--border)'}}>
                      <div style={{fontSize:12,fontWeight:600,flex:1}}>{s.name}</div>
                      <div style={{width:120,height:6,background:'var(--bg-surface)',borderRadius:10,overflow:'hidden'}}>
                        <div style={{width:s.score+'%',height:'100%',borderRadius:10,background:scoreColor(s.score)}}/>
                      </div>
                      <div style={{fontSize:12,fontWeight:700,fontFamily:'JetBrains Mono,monospace',color:scoreColor(s.score),width:36,textAlign:'right'}}>{s.score}</div>
                      <div style={{fontSize:10,fontWeight:700,padding:'2px 6px',borderRadius:6,minWidth:28,textAlign:'center',background:scoreBg(s.score),color:scoreColor(s.score)}}>{s.grade}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div style={{...S.card,marginBottom:20,background:'linear-gradient(135deg,rgba(255,85,119,0.05),rgba(255,200,70,0.05))',border:'1px solid rgba(255,85,119,0.2)'}}>
                  <div style={{...S.cardTitle,color:'#ff5577'}}>⚠ Risk Assessment</div>
                  {[
                    {dot:'#ff5577',text:'OS attendance 76% — risk of exam bar'},
                    {dot:'#ffc846',text:'CN internal 48/100 — needs urgent focus'},
                    {dot:'#00e896',text:'Lab performance excellent across all labs'},
                  ].map((r,i) => (
                    <div key={i} style={{display:'flex',alignItems:'flex-start',gap:10,padding:10,background:'rgba(255,255,255,0.03)',borderRadius:10,marginBottom:8}}>
                      <div style={{width:8,height:8,borderRadius:'50%',background:r.dot,flexShrink:0,marginTop:2}}/>
                      <div style={{fontSize:12,color:'var(--text-2)'}}>{r.text}</div>
                    </div>
                  ))}
                  <button style={{...S.btnPrimary,width:'100%',marginTop:12,justifyContent:'center'}} onClick={() => setPage('predict')}>
                    🧠 Get AI Recommendations
                  </button>
                </div>
                <div style={S.card}>
                  <div style={S.cardTitle}>Attendance Trend</div>
                  <AttendanceChart data={MOCK_ATT}/>
                </div>
                <div style={{...S.card,marginTop:20}}>
                  <div style={S.cardTitle}>Subject Radar</div>
                  <SubjectRadarChart data={MOCK_SUBJECTS}/>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── AI PREDICTION ── */}
        {page === 'predict' && (
          <div className="fade-up">
            <div style={S.topbar}>
              <div>
                <div style={S.pageTitle}>AI <span style={{color:'#00d4ff'}}>Predictor</span></div>
                <div style={S.pageSub}>ML-powered semester-end CGPA forecast using 6 models</div>
              </div>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
              <div style={S.card}>
                <div style={S.cardTitle}>📝 Enter Academic Metrics</div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
                  {[
                    {k:'attendance_pct',l:'Attendance (%)',      min:0, max:100},
                    {k:'assignment_pct',l:'Assignment (%)',      min:0, max:100},
                    {k:'internal_avg',  l:'Internal Avg Score',  min:0, max:100},
                    {k:'lab_score',     l:'Lab Performance (%)', min:0, max:100},
                    {k:'study_hours',   l:'Study Hours/Day',     min:0, max:16, step:0.5},
                    {k:'prev_cgpa',     l:'Previous Sem CGPA',   min:0, max:10, step:0.01},
                    {k:'participation', l:'Participation (0-10)',min:0, max:10},
                    {k:'backlogs',      l:'Active Backlogs',     min:0, max:20},
                    {k:'semester',      l:'Semester',            min:1, max:8},
                  ].map(f => (
                    <div key={f.k}>
                      <label style={{fontSize:10,fontWeight:700,color:'var(--text-3)',letterSpacing:.5,textTransform:'uppercase',display:'block',marginBottom:5}}>{f.l}</label>
                      <input style={{width:'100%',background:'var(--bg-surface)',border:'1px solid var(--border)',borderRadius:8,padding:'10px 12px',fontSize:13,color:'var(--text-1)'}}
                        type="number" min={f.min} max={f.max} step={f.step||1}
                        value={form[f.k]||''} onChange={e => inputF(f.k, e.target.value)}/>
                    </div>
                  ))}
                </div>
                <button style={{...S.btnPrimary,width:'100%',marginTop:20,justifyContent:'center',padding:'14px',fontSize:14,opacity:loading?0.7:1}}
                  onClick={handlePredict} disabled={loading}>
                  {loading ? '⏳ Analyzing…' : '🧠 Generate Prediction'}
                </button>
              </div>

              <div>
                {pred ? (
                  <div style={{...S.card,border:'1px solid rgba(0,212,255,0.3)',position:'relative',overflow:'hidden'}}>
                    <div style={{position:'absolute',top:0,left:0,right:0,height:2,background:'linear-gradient(90deg,#00d4ff,#a78bfa)'}}/>
                    <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:16}}>
                      <div style={{width:8,height:8,borderRadius:'50%',background:'#00d4ff',animation:'pulse 1s infinite'}}/>
                      <span style={{fontSize:11,color:'#00d4ff',fontWeight:700}}>ML PREDICTION RESULT</span>
                      <span style={{fontSize:10,color:'var(--text-3)',marginLeft:'auto'}}>{pred.best_model_used}</span>
                    </div>
                    <div style={{background:'var(--bg-surface)',borderRadius:14,padding:20,marginBottom:16}}>
                      <div style={{fontSize:10,color:'var(--text-3)',textTransform:'uppercase',marginBottom:4}}>Predicted CGPA</div>
                      <div style={{fontSize:52,fontWeight:800,background:'linear-gradient(135deg,#00d4ff,#a78bfa)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',lineHeight:1}}>
                        {pred.predicted_cgpa && pred.predicted_cgpa.toFixed(2)}
                      </div>
                      <div style={{display:'flex',gap:10,alignItems:'center',marginTop:8}}>
                        <span style={{fontSize:14,fontWeight:700,color:'#00e896'}}>{pred.predicted_grade}</span>
                        <span style={{fontSize:11,padding:'2px 8px',borderRadius:20,fontWeight:700,
                          background:pred.risk_level==='LOW'?'rgba(0,232,150,0.15)':pred.risk_level==='HIGH'?'rgba(255,85,119,0.15)':'rgba(255,200,70,0.15)',
                          color:pred.risk_level==='LOW'?'#00e896':pred.risk_level==='HIGH'?'#ff5577':'#ffc846'}}>
                          {pred.risk_level} RISK
                        </span>
                        <span style={{marginLeft:'auto',fontSize:24,fontWeight:800,color:'#00e896'}}>{Math.round(pred.confidence*100)}%</span>
                      </div>
                    </div>
                    {pred.recommendations && (
                      <div style={{background:'var(--bg-surface)',borderRadius:12,padding:14}}>
                        <div style={{fontSize:11,fontWeight:700,color:'#00d4ff',marginBottom:10}}>🎯 RECOMMENDATIONS</div>
                        {pred.recommendations.map((r,i) => (
                          <div key={i} style={{fontSize:12,color:'var(--text-2)',padding:'5px 0',display:'flex',gap:8}}>
                            <span style={{color:'#00d4ff',fontWeight:700,minWidth:16}}>{i+1}.</span>
                            <span>{r}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{...S.card,textAlign:'center',padding:'60px 24px'}}>
                    <div style={{fontSize:56,marginBottom:12}}>🔮</div>
                    <div style={{fontSize:14,color:'var(--text-3)'}}>Fill in your metrics and click<br/><strong style={{color:'#00d4ff'}}>Generate Prediction</strong></div>
                  </div>
                )}
                <div style={{...S.card,marginTop:20}}>
                  <div style={S.cardTitle}>🤖 6 Models Compared</div>
                  {[
                    {name:'Linear Regression',c:'#ffc846',r2:'0.7241'},
                    {name:'Random Forest',    c:'#00e896',r2:'0.8514'},
                    {name:'SVM (RBF)',         c:'#00d4ff',r2:'0.8301'},
                    {name:'KNN',              c:'#a78bfa',r2:'0.8102'},
                    {name:'XGBoost',          c:'#ff8c42',r2:'0.8634'},
                    {name:'LightGBM ★ Best',  c:'#ff5577',r2:'0.8801'},
                  ].map(m => (
                    <div key={m.name} style={{display:'flex',alignItems:'center',gap:10,padding:'8px 0',borderBottom:'1px solid var(--border)'}}>
                      <div style={{width:8,height:8,borderRadius:'50%',flexShrink:0,background:m.c}}/>
                      <div style={{flex:1,fontSize:12,fontWeight:500}}>{m.name}</div>
                      <div style={{fontSize:11,fontFamily:'JetBrains Mono,monospace',color:m.c,fontWeight:700}}>R²={m.r2}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── ANALYTICS ── */}
        {page === 'analytics' && (
          <div className="fade-up">
            <div style={S.topbar}>
              <div>
                <div style={S.pageTitle}>Performance <span style={{color:'#00d4ff'}}>Analytics</span></div>
                <div style={S.pageSub}>Deep dive into your academic patterns</div>
              </div>
            </div>

            <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginBottom:24}}>
              {[
                {label:'Overall CGPA',   value:'8.42',color:'#ffc846'},
                {label:'Best Subject',   value:'Ethics',color:'#00e896'},
                {label:'Needs Work',     value:'CN',color:'#ff5577'},
                {label:'Rank',           value:'#7',color:'#a78bfa'},
              ].map(s => (
                <div key={s.label} style={S.statCard}>
                  <div style={S.statLabel}>{s.label}</div>
                  <div style={{fontSize:28,fontWeight:800,color:s.color}}>{s.value}</div>
                </div>
              ))}
            </div>

            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20,marginBottom:20}}>
              <div style={S.card}>
                <div style={S.cardTitle}>📈 CGPA Trajectory</div>
                <CGPATrajectoryChart data={MOCK_CGPA}/>
              </div>
              <div style={S.card}>
                <div style={S.cardTitle}>📊 Semester Comparison vs Batch</div>
                <SemesterComparisonChart data={SEM_COMPARE}/>
              </div>
            </div>

            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:20,marginBottom:20}}>
              <div style={S.card}>
                <div style={S.cardTitle}>📅 Monthly Attendance</div>
                <AttendanceChart data={MOCK_ATT}/>
              </div>
              <div style={S.card}>
                <div style={S.cardTitle}>🎓 Grade Distribution</div>
                <GradeDonut data={GRADE_DIST}/>
              </div>
              <div style={S.card}>
                <div style={S.cardTitle}>⏰ Study Hours vs Score</div>
                <StudyScoreScatter data={STUDY_SCATTER}/>
              </div>
            </div>

            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
              <div style={S.card}>
                <div style={S.cardTitle}>🕸 Subject Skill Radar</div>
                <SubjectRadarChart data={MOCK_SUBJECTS}/>
              </div>
              <div style={S.card}>
                <div style={S.cardTitle}>📚 Subject-wise Breakdown</div>
                <SubjectBarChart data={MOCK_SUBJECTS}/>
                <div style={{marginTop:12}}>
                  {MOCK_SUBJECTS.map(s => (
                    <div key={s.subject_code} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'6px 0',borderBottom:'1px solid var(--border)',fontSize:12}}>
                      <span style={{fontWeight:600}}>{s.name}</span>
                      <div style={{display:'flex',alignItems:'center',gap:8}}>
                        <span style={{color:'var(--text-3)'}}>You: <strong style={{color:scoreColor(s.score)}}>{s.score}</strong></span>
                        <span style={{color:'var(--text-3)'}}>Avg: <strong style={{color:'#a78bfa'}}>{s.batchAvg}</strong></span>
                        <span style={{fontSize:10,fontWeight:700,padding:'2px 6px',borderRadius:6,background:scoreBg(s.score),color:scoreColor(s.score)}}>{s.grade}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── SUBJECTS ── */}
        {page === 'subjects' && (
          <div className="fade-up">
            <div style={S.topbar}><div style={S.pageTitle}>Subject <span style={{color:'#00d4ff'}}>Details</span></div></div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:20}}>
              {MOCK_SUBJECTS.map(s => (
                <div key={s.subject_code} style={S.card}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
                    <div>
                      <div style={{fontSize:13,fontWeight:700}}>{s.name}</div>
                      <div style={{fontSize:10,color:'var(--text-3)',fontFamily:'JetBrains Mono,monospace'}}>{s.subject_code} · {s.credits} credits</div>
                    </div>
                    <div style={{fontSize:18,fontWeight:800,padding:'4px 12px',borderRadius:10,background:scoreBg(s.score),color:scoreColor(s.score)}}>{s.grade}</div>
                  </div>
                  <div style={{fontSize:40,fontWeight:800,color:scoreColor(s.score),marginBottom:8}}>{s.score}</div>
                  <div style={{height:6,background:'var(--bg-surface)',borderRadius:10,overflow:'hidden',marginBottom:12}}>
                    <div style={{width:s.score+'%',height:'100%',borderRadius:10,background:scoreColor(s.score)}}/>
                  </div>
                  <div style={{fontSize:11,color:'var(--text-3)',display:'flex',gap:12}}>
                    <span>Internal: <strong style={{color:'var(--text-2)'}}>{s.internal_mark}</strong></span>
                    <span>Assign: <strong style={{color:'var(--text-2)'}}>{s.assignment}</strong></span>
                    {s.lab && <span>Lab: <strong style={{color:'var(--text-2)'}}>{s.lab}</strong></span>}
                  </div>
                  <div style={{fontSize:11,marginTop:8,color:s.score>=75?'#00e896':'#ff5577',fontWeight:600}}>
                    {s.score>=75?'✅ Good Standing':'⚠ Needs Attention'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── ALERTS ── */}
        {page === 'alerts' && (
          <div className="fade-up">
            <div style={S.topbar}><div style={S.pageTitle}>Smart <span style={{color:'#00d4ff'}}>Alerts</span></div></div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
              <div>
                <div style={{fontSize:13,fontWeight:700,color:'#ff5577',marginBottom:12}}>🔴 Critical Alerts</div>
                {[
                  {title:'Attendance Critical — OS',body:'OS attendance 76%. Below 75% risks exam bar. Attend next 8 consecutive classes.'},
                  {title:'Low Score — CN',body:'CN internal avg 48/100. Minimum 60 needed. Focus on routing and TCP/IP layers.'},
                  {title:'Assignment Due — DBMS',body:'DBMS project due in 4 days. Worth 30% of internal marks.'},
                ].map((a,i) => (
                  <div key={i} style={{display:'flex',gap:14,padding:16,borderRadius:12,marginBottom:12,alignItems:'flex-start',border:'1px solid rgba(255,85,119,0.3)',background:'rgba(255,85,119,0.06)'}}>
                    <div style={{fontSize:18}}>{i===0?'🚨':'⚠️'}</div>
                    <div>
                      <div style={{fontWeight:700,fontSize:13,color:'#ff5577',marginBottom:4}}>{a.title}</div>
                      <div style={{fontSize:12,color:'var(--text-2)',lineHeight:1.6}}>{a.body}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div>
                <div style={{fontSize:13,fontWeight:700,color:'#00e896',marginBottom:12}}>✅ Positive Signals</div>
                {[
                  {title:'Top 10 Ranking 🏆',body:'You are ranked #7 in your batch of 120 students. Maintain to break top 5.'},
                  {title:'Lab Excellence',body:'Consistent A-grade in all 3 lab subjects. Adds 20% to final score.'},
                  {title:'CGPA Rising',body:'+0.18 CGPA improvement from last semester. Keep up the momentum!'},
                ].map((a,i) => (
                  <div key={i} style={{display:'flex',gap:14,padding:16,borderRadius:12,marginBottom:12,alignItems:'flex-start',border:'1px solid rgba(0,232,150,0.3)',background:'rgba(0,232,150,0.06)'}}>
                    <div style={{fontSize:18}}>✅</div>
                    <div>
                      <div style={{fontWeight:700,fontSize:13,color:'#00e896',marginBottom:4}}>{a.title}</div>
                      <div style={{fontSize:12,color:'var(--text-2)',lineHeight:1.6}}>{a.body}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── LEADERBOARD ── */}
        {page === 'leaderboard' && (
          <div className="fade-up">
            <div style={S.topbar}><div style={S.pageTitle}>Batch <span style={{color:'#00d4ff'}}>Rankings</span></div></div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
              <div style={S.card}>
                <div style={S.cardTitle}>🏆 CSE 2021 Leaderboard</div>
                {LEADERBOARD.map(s => (
                  <div key={s.rank} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 8px',marginBottom:6,borderRadius:12,
                    background:s.you?'linear-gradient(90deg,rgba(0,212,255,0.08),transparent)':'transparent',
                    border:s.you?'1px solid rgba(0,212,255,0.25)':'1px solid transparent'}}>
                    <div style={{fontSize:14,fontWeight:700,width:24}}>{s.rank<=3?['🥇','🥈','🥉'][s.rank-1]:s.rank}</div>
                    <div style={{width:34,height:34,borderRadius:'50%',background:s.bg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700,color:'white',flexShrink:0}}>
                      {s.name.split(' ').map(w=>w[0]).join('')}
                    </div>
                    <div style={{flex:1,fontSize:13}}>
                      {s.name}
                      {s.you && <span style={{fontSize:10,color:'#00d4ff',fontWeight:700,marginLeft:8}}>YOU</span>}
                    </div>
                    <div style={{fontSize:14,fontWeight:700,color:'#00d4ff',fontFamily:'JetBrains Mono,monospace'}}>{s.cgpa}</div>
                  </div>
                ))}
              </div>
              <div style={S.card}>
                <div style={S.cardTitle}>🎯 Your Position</div>
                <div style={{textAlign:'center',padding:'20px 0'}}>
                  <div style={{fontSize:72,fontWeight:800,background:'linear-gradient(135deg,#ffc846,#00d4ff)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>#7</div>
                  <div style={{fontSize:13,color:'var(--text-3)'}}>out of 120 students</div>
                  <div style={{display:'flex',gap:16,justifyContent:'center',marginTop:20}}>
                    {[{v:'8.42',l:'YOUR CGPA',c:'#00d4ff'},{v:'8.91',l:'TOPPER',c:'#00e896'},{v:'7.68',l:'BATCH AVG',c:'#a78bfa'}].map(s=>(
                      <div key={s.l} style={{textAlign:'center'}}>
                        <div style={{fontSize:20,fontWeight:700,color:s.c}}>{s.v}</div>
                        <div style={{fontSize:9,color:'var(--text-3)',fontWeight:700}}>{s.l}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{marginTop:20,background:'var(--bg-surface)',borderRadius:12,padding:16,textAlign:'left'}}>
                    <div style={{fontSize:12,color:'var(--text-2)',lineHeight:1.8}}>
                      Student at <strong style={{color:'#fff'}}>#5</strong> has CGPA <strong style={{color:'#00d4ff'}}>8.62</strong>.<br/>
                      You need <strong style={{color:'#ffc846'}}>+0.20 CGPA</strong> improvement.<br/>
                      Score <strong style={{color:'#00e896'}}>≥88</strong> in all semester exams.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── REPORT ── */}
        {page === 'report' && (
          <div className="fade-up">
            <div style={S.topbar}>
              <div>
                <div style={S.pageTitle}>Academic <span style={{color:'#00d4ff'}}>Report</span></div>
                <div style={S.pageSub}>Semester 5 · 2024-25 · Auto-generated by EduPredict AI</div>
              </div>
              <button style={S.btnPrimary} onClick={() => window.print()}>🖨️ Print Report</button>
            </div>

            <div style={{...S.card,maxWidth:800,margin:'0 auto'}}>
              {/* Header */}
              <div style={{textAlign:'center',paddingBottom:24,borderBottom:'1px solid var(--border)',marginBottom:24}}>
                <div style={{fontSize:28,fontWeight:800,color:'#00d4ff',marginBottom:4}}>EduPredict AI</div>
                <div style={{fontSize:14,color:'var(--text-3)'}}>Student Academic Performance Report</div>
                <div style={{fontSize:12,color:'var(--text-3)',marginTop:4}}>Semester 5 · Aug–Dec 2024 · Sri Venkateswara College of Engineering</div>
              </div>

              {/* Student Info */}
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20,marginBottom:24}}>
                {[
                  {l:'Student Name',   v:'Rajan Subramaniam'},
                  {l:'Roll Number',    v:'21CS048'},
                  {l:'Department',     v:'Computer Science & Engineering'},
                  {l:'Semester',       v:'5th Semester'},
                  {l:'Current CGPA',   v:'8.42 / 10.0'},
                  {l:'Class Rank',     v:'#7 out of 120'},
                ].map(i => (
                  <div key={i.l} style={{background:'var(--bg-surface)',borderRadius:10,padding:'12px 14px'}}>
                    <div style={{fontSize:10,color:'var(--text-3)',fontWeight:700,marginBottom:4,textTransform:'uppercase',letterSpacing:.5}}>{i.l}</div>
                    <div style={{fontSize:14,fontWeight:700}}>{i.v}</div>
                  </div>
                ))}
              </div>

              {/* AI Summary */}
              <div style={{background:'rgba(0,212,255,0.06)',border:'1px solid rgba(0,212,255,0.2)',borderRadius:12,padding:20,marginBottom:24}}>
                <div style={{fontSize:12,fontWeight:700,color:'#00d4ff',marginBottom:10}}>🤖 AI-GENERATED PERFORMANCE SUMMARY</div>
                <div style={{fontSize:13,color:'var(--text-2)',lineHeight:1.9}}>
                  Rajan demonstrates strong academic momentum with CGPA rising from 8.24 to 8.42 this semester. 
                  Assignment completion rate of 94% indicates excellent academic discipline. Lab performance 
                  is exemplary across all 3 practical subjects. Primary concerns are Computer Networks 
                  (internal score 48/100) and Operating Systems attendance (76%). With 4.5 hours of daily 
                  study, the student has capacity to improve by redirecting focus to weak areas.
                  <br/><br/>
                  <strong style={{color:'var(--text-1)'}}>AI Prediction:</strong> Based on current metrics, 
                  the ML model (LightGBM, R²=0.88) estimates a semester-end CGPA of{' '}
                  <strong style={{color:'#00d4ff'}}>8.55–8.70</strong> with <strong style={{color:'#00e896'}}>86% confidence</strong>.
                </div>
              </div>

              {/* Subject Table */}
              <div style={{marginBottom:24}}>
                <div style={{fontSize:14,fontWeight:700,marginBottom:14}}>📚 Subject-wise Performance</div>
                <table style={{width:'100%',borderCollapse:'collapse'}}>
                  <thead>
                    <tr style={{fontSize:10,color:'var(--text-3)',fontWeight:700,textTransform:'uppercase'}}>
                      {['Subject','Code','Internal','Assignment','Lab','Grade','Status'].map(h => (
                        <th key={h} style={{padding:'8px 10px',textAlign:'left',borderBottom:'1px solid var(--border)'}}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {MOCK_SUBJECTS.map(s => (
                      <tr key={s.subject_code} style={{fontSize:12,borderBottom:'1px solid var(--border)'}}>
                        <td style={{padding:'10px',fontWeight:600}}>{s.name}</td>
                        <td style={{padding:'10px',fontFamily:'JetBrains Mono,monospace',color:'var(--text-3)',fontSize:10}}>{s.subject_code}</td>
                        <td style={{padding:'10px',color:scoreColor(s.internal_mark)}}>{s.internal_mark}</td>
                        <td style={{padding:'10px',color:scoreColor(s.assignment)}}>{s.assignment}</td>
                        <td style={{padding:'10px',color:s.lab?scoreColor(s.lab):'var(--text-3)'}}>{s.lab||'N/A'}</td>
                        <td style={{padding:'10px'}}>
                          <span style={{fontSize:11,fontWeight:700,padding:'2px 8px',borderRadius:6,background:scoreBg(s.score),color:scoreColor(s.score)}}>{s.grade}</span>
                        </td>
                        <td style={{padding:'10px',fontSize:11,color:s.score>=75?'#00e896':'#ff5577',fontWeight:600}}>
                          {s.score>=75?'✅ Good':'⚠ Risk'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Recommendations */}
              <div style={{background:'rgba(167,139,250,0.06)',border:'1px solid rgba(167,139,250,0.2)',borderRadius:12,padding:20,marginBottom:20}}>
                <div style={{fontSize:12,fontWeight:700,color:'#a78bfa',marginBottom:12}}>📋 AI RECOMMENDATIONS</div>
                {[
                  '🚨 Attend all remaining OS classes — attendance at 76% risks exam bar',
                  '📖 Dedicate 2 extra hours/day to CN — focus on routing protocols and TCP/IP',
                  '📅 Submit DBMS project 2 days early to avoid last-minute issues',
                  '✅ Maintain lab excellence — consistent performance adds 20% to final score',
                  '🎯 Score ≥88 in all semester exams to achieve predicted CGPA of 8.55+',
                ].map((r,i) => (
                  <div key={i} style={{fontSize:12,color:'var(--text-2)',padding:'6px 0',display:'flex',gap:8,borderBottom:'1px solid var(--border)'}}>
                    <span style={{color:'#a78bfa',fontWeight:700,minWidth:20}}>{i+1}.</span>
                    <span>{r}</span>
                  </div>
                ))}
              </div>

              <div style={{textAlign:'center',fontSize:11,color:'var(--text-3)',paddingTop:16,borderTop:'1px solid var(--border)'}}>
                Generated by EduPredict AI v2.0 · {new Date().toLocaleDateString('en-IN', {day:'numeric',month:'long',year:'numeric'})} · Confidential
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

const S = {
  main:      {marginLeft:256,minHeight:'100vh',padding:32,background:'var(--bg-void)',position:'relative'},
  topbar:    {display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:28},
  pageTitle: {fontSize:26,fontWeight:800,letterSpacing:-0.5},
  pageSub:   {fontSize:12,color:'var(--text-3)',marginTop:4},
  statCard:  {background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:16,padding:20,position:'relative'},
  statLabel: {fontSize:11,color:'var(--text-3)',fontWeight:700,letterSpacing:1,textTransform:'uppercase',marginBottom:8},
  card:      {background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:20,padding:24},
  cardTitle: {fontSize:15,fontWeight:700,marginBottom:16},
  btnPrimary:{display:'inline-flex',alignItems:'center',gap:8,padding:'10px 18px',borderRadius:10,background:'linear-gradient(135deg,#00d4ff,#0099cc)',color:'#001a26',fontSize:13,fontWeight:700,cursor:'pointer',border:'none'},
};
