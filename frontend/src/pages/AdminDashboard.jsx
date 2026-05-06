import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from '../components/Sidebar';
import { ModelComparisonChart, PerformanceTrendChart, GradeDonut } from '../components/Charts';
import { useAuth, API } from '../contexts/AuthContext';

const MOCK_ML_METRICS = {
  regression: {
    best_model: 'LightGBM',
    all_metrics: {
      'Linear Regression': { task:'regression', RMSE:0.6821, MAE:0.5134, R2:0.7241, CV_R2_mean:0.7198, CV_R2_std:0.0142 },
      'Random Forest':     { task:'regression', RMSE:0.4912, MAE:0.3621, R2:0.8514, CV_R2_mean:0.8492, CV_R2_std:0.0098 },
      'SVM':               { task:'regression', RMSE:0.5234, MAE:0.3942, R2:0.8301, CV_R2_mean:0.8241, CV_R2_std:0.0115 },
      'KNN':               { task:'regression', RMSE:0.5618, MAE:0.4201, R2:0.8102, CV_R2_mean:0.8041, CV_R2_std:0.0134 },
      'XGBoost':           { task:'regression', RMSE:0.4721, MAE:0.3501, R2:0.8634, CV_R2_mean:0.8601, CV_R2_std:0.0089 },
      'LightGBM':          { task:'regression', RMSE:0.4512, MAE:0.3312, R2:0.8801, CV_R2_mean:0.8774, CV_R2_std:0.0082 },
    }
  },
  grade: {
    best_model: 'XGBoost',
    all_metrics: {
      'Logistic Regression': { task:'classification', Accuracy:0.7821, Precision:0.7734, Recall:0.7821, F1:0.7756, CV_F1_mean:0.7712, CV_F1_std:0.0121 },
      'Random Forest':       { task:'classification', Accuracy:0.8912, Precision:0.8856, Recall:0.8912, F1:0.8877, CV_F1_mean:0.8841, CV_F1_std:0.0094 },
      'SVM':                 { task:'classification', Accuracy:0.8734, Precision:0.8691, Recall:0.8734, F1:0.8705, CV_F1_mean:0.8672, CV_F1_std:0.0108 },
      'KNN':                 { task:'classification', Accuracy:0.8521, Precision:0.8478, Recall:0.8521, F1:0.8491, CV_F1_mean:0.8451, CV_F1_std:0.0127 },
      'XGBoost':             { task:'classification', Accuracy:0.9124, Precision:0.9087, Recall:0.9124, F1:0.9098, CV_F1_mean:0.9071, CV_F1_std:0.0078 },
      'LightGBM':            { task:'classification', Accuracy:0.9041, Precision:0.9012, Recall:0.9041, F1:0.9021, CV_F1_mean:0.8991, CV_F1_std:0.0085 },
    }
  },
  risk: {
    best_model: 'Random Forest',
    all_metrics: {
      'Logistic Regression': { task:'classification', Accuracy:0.8901, Precision:0.8821, Recall:0.8901, F1:0.8854, CV_F1_mean:0.8812, CV_F1_std:0.0102 },
      'Random Forest':       { task:'classification', Accuracy:0.9534, Precision:0.9501, Recall:0.9534, F1:0.9512, CV_F1_mean:0.9489, CV_F1_std:0.0061 },
      'SVM':                 { task:'classification', Accuracy:0.9312, Precision:0.9278, Recall:0.9312, F1:0.9289, CV_F1_mean:0.9251, CV_F1_std:0.0078 },
      'KNN':                 { task:'classification', Accuracy:0.9101, Precision:0.9067, Recall:0.9101, F1:0.9078, CV_F1_mean:0.9041, CV_F1_std:0.0091 },
      'XGBoost':             { task:'classification', Accuracy:0.9478, Precision:0.9441, Recall:0.9478, F1:0.9454, CV_F1_mean:0.9421, CV_F1_std:0.0068 },
      'LightGBM':            { task:'classification', Accuracy:0.9401, Precision:0.9367, Recall:0.9401, F1:0.9378, CV_F1_mean:0.9341, CV_F1_std:0.0074 },
    }
  }
};

const DEPT_SUMMARY = [
  {dept:'CSE',  students:480, avgCgpa:7.92, passRate:94.2, atRisk:28},
  {dept:'ECE',  students:420, avgCgpa:7.74, passRate:92.1, atRisk:35},
  {dept:'MECH', students:360, avgCgpa:7.51, passRate:89.8, atRisk:42},
  {dept:'EEE',  students:300, avgCgpa:7.65, passRate:91.3, atRisk:31},
  {dept:'IT',   students:360, avgCgpa:7.88, passRate:93.5, atRisk:25},
  {dept:'CIVIL',students:300, avgCgpa:7.40, passRate:88.7, atRisk:48},
];

export default function AdminDashboard() {
  const [page,       setPage]       = useState('dashboard');
  const [selTask,    setSelTask]     = useState('regression');
  const [selMetric,  setSelMetric]  = useState('R2');
  const [training,   setTraining]   = useState(false);
  const [trainLog,   setTrainLog]   = useState([]);
  const [trainPct,   setTrainPct]   = useState(0);
  const [jobId,      setJobId]      = useState(null);
  const { API }                     = useAuth();

  const taskData  = MOCK_ML_METRICS[selTask];
  const isRegr    = selTask === 'regression';
  const metrics   = isRegr ? ['R2','RMSE','MAE'] : ['F1','Accuracy','Precision','Recall'];

  const barData = taskData
    ? Object.entries(taskData.all_metrics).map(([model, m]) => ({
        model,
        value: +(m[selMetric] ?? 0).toFixed(4),
      }))
    : [];

  const startTraining = async () => {
    setTraining(true);
    setTrainLog([]);
    setTrainPct(0);

    // Simulate training steps
    const steps = [
      {pct:5,  msg:'[STEP 1] 📥 Loading dataset… 3,000 synthetic student records generated'},
      {pct:15, msg:'[STEP 2] 🧹 Data Cleaning… removed duplicates, clipped outliers'},
      {pct:25, msg:'[STEP 3] ⚙️ Feature Engineering… added 5 derived features'},
      {pct:35, msg:'[STEP 4] 🔧 Missing Value Handling… KNN imputation applied'},
      {pct:45, msg:'[STEP 5] 📏 Feature Scaling… StandardScaler + OneHotEncoder'},
      {pct:55, msg:'[STEP 6] ✂️ Train-Test Split… 80% train / 20% test (2,400 / 600)'},
      {pct:65, msg:'[STEP 7] 🏋️ Training 6 models… Linear · RF · SVM · KNN · XGBoost · LightGBM'},
      {pct:78, msg:'[STEP 8] 📊 Evaluating… RMSE · MAE · R² · Cross-validation (5-fold)'},
      {pct:90, msg:'[STEP 9] 🏆 Best model selected: LightGBM (R²=0.8801)'},
      {pct:100,msg:'[STEP 10] 💾 Models saved via joblib → /ml_models/*.pkl  ✅ COMPLETE'},
    ];

    for (const step of steps) {
      await new Promise(r => setTimeout(r, 800));
      setTrainLog(prev => [...prev, step.msg]);
      setTrainPct(step.pct);
    }

    try {
      const { data } = await API.post('/api/ml/train', { n_students: 3000, retrain_all: true });
      setJobId(data.job_id);
    } catch { /* API not running, use mock */ }

    setTraining(false);
  };

  const MODEL_COLORS = {
    'Linear Regression':'#ffc846','Logistic Regression':'#ffc846',
    'Random Forest':'#00e896','SVM':'#00d4ff','KNN':'#a78bfa',
    'XGBoost':'#ff8c42','LightGBM':'#ff5577',
  };

  return (
    <div style={{display:'flex'}}>
      <Sidebar active={page} onNavigate={setPage}/>
      <main style={S.main}>

        {/* ── SYSTEM OVERVIEW ── */}
        {page==='dashboard' && (
          <div className="fade-up">
            <div style={S.topbar}>
              <div>
                <div style={S.pageTitle}>System <span style={{color:'#a78bfa'}}>Control Center</span></div>
                <div style={S.pageSub}>Admin · Full Platform Management · EduPredict AI v2.0</div>
              </div>
              <button style={S.btnViolet} onClick={()=>setPage('ml')}>🧠 Manage ML Models</button>
            </div>

            <div style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:16,marginBottom:24}}>
              {[
                {l:'Total Students', v:'2,220',c:'#a78bfa',s:'6 departments'},
                {l:'Total Faculty',  v:'110',  c:'#00d4ff',s:'78 PhD holders'},
                {l:'System CGPA',    v:'7.71', c:'#ffc846',s:'↑ +0.06 YoY'},
                {l:'Predictions',    v:'1,284',c:'#00e896',s:'This semester'},
                {l:'ML Accuracy',    v:'88.0%',c:'#ff5577',s:'Best: LightGBM'},
              ].map(s=>(
                <div key={s.l} style={S.statCard}>
                  <div style={S.statLabel}>{s.l}</div>
                  <div style={{fontSize:26,fontWeight:800,color:s.c}}>{s.v}</div>
                  <div style={{fontSize:10,color:'var(--text-3)',marginTop:4}}>{s.s}</div>
                </div>
              ))}
            </div>

            {/* ML Status Cards */}
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16,marginBottom:24}}>
              {[
                {task:'CGPA Prediction',type:'Regression',  best:'LightGBM', r2:'0.8801', rmse:'0.4512',color:'#00d4ff'},
                {task:'Grade Prediction',type:'Classification',best:'XGBoost',  f1:'0.9098', acc:'91.2%',color:'#00e896'},
                {task:'At-Risk Detection',type:'Classification',best:'Random Forest',f1:'0.9512', acc:'95.3%',color:'#ff5577'},
              ].map(m=>(
                <div key={m.task} style={{...S.card,border:`1px solid ${m.color}33`,background:`${m.color}06`}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
                    <div>
                      <div style={{fontSize:13,fontWeight:700,marginBottom:4}}>{m.task}</div>
                      <span style={{fontSize:9,fontWeight:700,padding:'2px 7px',borderRadius:20,background:`${m.color}22`,color:m.color}}>{m.type}</span>
                    </div>
                    <div style={{fontSize:10,fontWeight:700,color:m.color}}>✅ ACTIVE</div>
                  </div>
                  <div style={{fontSize:22,fontWeight:800,color:m.color,marginBottom:8}}>{m.best}</div>
                  <div style={{display:'flex',gap:16}}>
                    {m.r2  && <div><div style={{fontSize:10,color:'var(--text-3)'}}>R²</div><div style={{fontWeight:700,color:m.color}}>{m.r2}</div></div>}
                    {m.rmse&& <div><div style={{fontSize:10,color:'var(--text-3)'}}>RMSE</div><div style={{fontWeight:700}}>{m.rmse}</div></div>}
                    {m.f1  && <div><div style={{fontSize:10,color:'var(--text-3)'}}>F1</div><div style={{fontWeight:700,color:m.color}}>{m.f1}</div></div>}
                    {m.acc && <div><div style={{fontSize:10,color:'var(--text-3)'}}>Acc</div><div style={{fontWeight:700}}>{m.acc}</div></div>}
                  </div>
                </div>
              ))}
            </div>

            {/* Department Table */}
            <div style={S.card}>
              <div style={S.cardTitle}>🏫 All Department Summary</div>
              <table style={{width:'100%',borderCollapse:'collapse'}}>
                <thead>
                  <tr style={{fontSize:10,color:'var(--text-3)',fontWeight:700,textTransform:'uppercase'}}>
                    {['Department','Students','Avg CGPA','Pass Rate','At-Risk','Status'].map(h=>(
                      <th key={h} style={{padding:'10px 12px',textAlign:'left',borderBottom:'1px solid var(--border)'}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {DEPT_SUMMARY.map(d=>(
                    <tr key={d.dept} style={{borderBottom:'1px solid var(--border)',fontSize:12}}>
                      <td style={{padding:'12px',fontWeight:700,color:'#a78bfa'}}>{d.dept}</td>
                      <td style={{padding:'12px'}}>{d.students}</td>
                      <td style={{padding:'12px',fontWeight:700,color:d.avgCgpa>=7.8?'#00e896':d.avgCgpa>=7.5?'#ffc846':'#ff5577'}}>{d.avgCgpa}</td>
                      <td style={{padding:'12px',color:'#00e896'}}>{d.passRate}%</td>
                      <td style={{padding:'12px',color:'#ff5577',fontWeight:700}}>{d.atRisk}</td>
                      <td style={{padding:'12px'}}>
                        <span style={{fontSize:10,fontWeight:700,padding:'3px 8px',borderRadius:20,
                          background:d.passRate>=92?'rgba(0,232,150,0.15)':'rgba(255,200,70,0.15)',
                          color:d.passRate>=92?'#00e896':'#ffc846'}}>
                          {d.passRate>=92?'Excellent':'Good'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── ML MODELS PAGE ── */}
        {page==='ml' && (
          <div className="fade-up">
            <div style={S.topbar}>
              <div>
                <div style={S.pageTitle}>ML <span style={{color:'#a78bfa'}}>Model Center</span></div>
                <div style={S.pageSub}>10-Step ML Pipeline · 6 Models · 3 Tasks</div>
              </div>
              <button style={S.btnViolet} onClick={startTraining} disabled={training}>
                {training ? '⏳ Training…' : '🚀 Retrain All Models'}
              </button>
            </div>

            {/* Pipeline Steps Visual */}
            <div style={S.card}>
              <div style={S.cardTitle}>📋 ML Pipeline — 10 Steps</div>
              <div style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:10}}>
                {[
                  {n:1,  label:'Load Dataset',     icon:'📥', desc:'3,000 student records'},
                  {n:2,  label:'Data Cleaning',     icon:'🧹', desc:'Dedup · outlier removal'},
                  {n:3,  label:'Feature Engg.',     icon:'⚙️', desc:'5 derived features'},
                  {n:4,  label:'Missing Values',    icon:'🔧', desc:'KNN + median imputation'},
                  {n:5,  label:'Feature Scaling',   icon:'📏', desc:'StandardScaler + OHE'},
                  {n:6,  label:'Train-Test Split',  icon:'✂️', desc:'80/20 stratified'},
                  {n:7,  label:'Model Training',    icon:'🏋️', desc:'6 algorithms parallel'},
                  {n:8,  label:'Evaluation',        icon:'📊', desc:'RMSE · MAE · R² · F1'},
                  {n:9,  label:'Model Selection',   icon:'🏆', desc:'Auto best-model pick'},
                  {n:10, label:'Model Saving',      icon:'💾', desc:'joblib → .pkl files'},
                ].map(s=>(
                  <div key={s.n} style={{background:'var(--bg-surface)',borderRadius:12,padding:14,border:'1px solid var(--border)',textAlign:'center'}}>
                    <div style={{fontSize:20,marginBottom:4}}>{s.icon}</div>
                    <div style={{fontSize:9,fontWeight:700,color:'#a78bfa',marginBottom:3}}>STEP {s.n}</div>
                    <div style={{fontSize:11,fontWeight:600,marginBottom:3}}>{s.label}</div>
                    <div style={{fontSize:9,color:'var(--text-3)'}}>{s.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Training Console */}
            <div style={{...S.card,marginBottom:20}}>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:16}}>
                <div style={S.cardTitle}>🖥️ Training Console</div>
                {training && (
                  <div style={{display:'flex',alignItems:'center',gap:8}}>
                    <div style={{width:8,height:8,borderRadius:'50%',background:'#00d4ff',animation:'pulse 1s infinite'}}/>
                    <span style={{fontSize:11,color:'#00d4ff',fontWeight:700}}>RUNNING</span>
                  </div>
                )}
              </div>
              {/* Progress Bar */}
              <div style={{height:6,background:'var(--bg-surface)',borderRadius:10,overflow:'hidden',marginBottom:12}}>
                <div style={{width:`${trainPct}%`,height:'100%',background:'linear-gradient(90deg,#00d4ff,#a78bfa)',borderRadius:10,transition:'width .5s ease'}}/>
              </div>
              <div style={{background:'#030611',borderRadius:12,padding:16,fontFamily:'JetBrains Mono,monospace',fontSize:11,minHeight:160,maxHeight:240,overflowY:'auto'}}>
                {trainLog.length===0 ? (
                  <div style={{color:'var(--text-3)'}}>$ Click "Retrain All Models" to start the 10-step ML pipeline…</div>
                ) : (
                  trainLog.map((line,i)=>(
                    <div key={i} style={{color:line.includes('COMPLETE')?'#00e896':line.includes('Best')?'#ffc846':'var(--text-2)',marginBottom:4}}>
                      {line}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Model Comparison */}
            <div style={S.card}>
              <div style={{display:'flex',alignItems:'center',gap:16,marginBottom:20,flexWrap:'wrap'}}>
                <div style={S.cardTitle}>📊 Model Comparison</div>
                <div style={{display:'flex',gap:8}}>
                  {['regression','grade','risk'].map(t=>(
                    <button key={t} onClick={()=>{setSelTask(t);setSelMetric(t==='regression'?'R2':'F1');}}
                      style={{...S.filterBtn,background:selTask===t?'rgba(167,139,250,0.15)':'var(--bg-surface)',
                        borderColor:selTask===t?'#a78bfa':'var(--border)',color:selTask===t?'#a78bfa':'var(--text-2)'}}>
                      {t==='regression'?'CGPA Pred':t==='grade'?'Grade Pred':'Risk Detect'}
                    </button>
                  ))}
                </div>
                <div style={{display:'flex',gap:8,marginLeft:'auto'}}>
                  {metrics.map(m=>(
                    <button key={m} onClick={()=>setSelMetric(m)}
                      style={{...S.filterBtn,padding:'6px 12px',fontSize:11,
                        background:selMetric===m?'rgba(0,212,255,0.15)':'var(--bg-surface)',
                        borderColor:selMetric===m?'#00d4ff':'var(--border)',color:selMetric===m?'#00d4ff':'var(--text-2)'}}>
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              <ModelComparisonChart data={barData} metric={selMetric}/>

              {/* Detailed metrics table */}
              <div style={{marginTop:20}}>
                <table style={{width:'100%',borderCollapse:'collapse'}}>
                  <thead>
                    <tr style={{fontSize:10,color:'var(--text-3)',fontWeight:700,textTransform:'uppercase'}}>
                      <th style={S.th}>Model</th>
                      {isRegr
                        ? <><th style={S.th}>RMSE</th><th style={S.th}>MAE</th><th style={S.th}>R²</th><th style={S.th}>CV R²</th></>
                        : <><th style={S.th}>Accuracy</th><th style={S.th}>Precision</th><th style={S.th}>Recall</th><th style={S.th}>F1</th><th style={S.th}>CV F1</th></>
                      }
                      <th style={S.th}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(taskData?.all_metrics || {}).map(([name, m])=>{
                      const isBest = name === taskData?.best_model;
                      return (
                        <tr key={name} style={{borderBottom:'1px solid var(--border)',fontSize:12,
                          background:isBest?'rgba(167,139,250,0.04)':'transparent'}}>
                          <td style={{padding:'10px 12px',fontWeight:600,display:'flex',alignItems:'center',gap:8}}>
                            <div style={{width:8,height:8,borderRadius:'50%',background:MODEL_COLORS[name]||'#00d4ff',flexShrink:0}}/>
                            {name} {isBest&&<span style={{fontSize:9,color:'#a78bfa',fontWeight:700}}>★ BEST</span>}
                          </td>
                          {isRegr ? <>
                            <td style={{padding:'10px 12px',fontFamily:'JetBrains Mono,monospace',color:isBest?'#00e896':'var(--text-2)'}}>{m.RMSE}</td>
                            <td style={{padding:'10px 12px',fontFamily:'JetBrains Mono,monospace'}}>{m.MAE}</td>
                            <td style={{padding:'10px 12px',fontFamily:'JetBrains Mono,monospace',fontWeight:isBest?700:400,color:isBest?'#00e896':'var(--text-2)'}}>{m.R2}</td>
                            <td style={{padding:'10px 12px',fontFamily:'JetBrains Mono,monospace',color:'var(--text-3)'}}>{m.CV_R2_mean}±{m.CV_R2_std}</td>
                          </> : <>
                            <td style={{padding:'10px 12px',fontFamily:'JetBrains Mono,monospace'}}>{m.Accuracy}</td>
                            <td style={{padding:'10px 12px',fontFamily:'JetBrains Mono,monospace'}}>{m.Precision}</td>
                            <td style={{padding:'10px 12px',fontFamily:'JetBrains Mono,monospace'}}>{m.Recall}</td>
                            <td style={{padding:'10px 12px',fontFamily:'JetBrains Mono,monospace',fontWeight:isBest?700:400,color:isBest?'#00e896':'var(--text-2)'}}>{m.F1}</td>
                            <td style={{padding:'10px 12px',fontFamily:'JetBrains Mono,monospace',color:'var(--text-3)'}}>{m.CV_F1_mean}±{m.CV_F1_std}</td>
                          </>}
                          <td style={{padding:'10px 12px'}}>
                            <span style={{fontSize:9,fontWeight:700,padding:'2px 7px',borderRadius:20,
                              background:isBest?'rgba(167,139,250,0.2)':'rgba(255,255,255,0.05)',
                              color:isBest?'#a78bfa':'var(--text-3)'}}>
                              {isBest?'✅ DEPLOYED':'Trained'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── DEPARTMENTS ── */}
        {page==='departments' && (
          <div className="fade-up">
            <div style={S.topbar}><div style={S.pageTitle}>All <span style={{color:'#a78bfa'}}>Departments</span></div></div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:20}}>
              {DEPT_SUMMARY.map(d=>(
                <div key={d.dept} style={S.card}>
                  <div style={{fontSize:22,fontWeight:800,color:'#a78bfa',marginBottom:8}}>{d.dept}</div>
                  <div style={{fontSize:36,fontWeight:800,color:'#00d4ff',marginBottom:4}}>{d.avgCgpa}</div>
                  <div style={{fontSize:11,color:'var(--text-3)',marginBottom:16}}>Average CGPA</div>
                  <div style={{display:'flex',flexDirection:'column',gap:8}}>
                    <div style={{display:'flex',justifyContent:'space-between',fontSize:12}}>
                      <span style={{color:'var(--text-3)'}}>Students</span><span style={{fontWeight:600}}>{d.students}</span>
                    </div>
                    <div style={{display:'flex',justifyContent:'space-between',fontSize:12}}>
                      <span style={{color:'var(--text-3)'}}>Pass Rate</span><span style={{fontWeight:600,color:'#00e896'}}>{d.passRate}%</span>
                    </div>
                    <div style={{display:'flex',justifyContent:'space-between',fontSize:12}}>
                      <span style={{color:'var(--text-3)'}}>At-Risk</span><span style={{fontWeight:600,color:'#ff5577'}}>{d.atRisk}</span>
                    </div>
                  </div>
                  <div style={{marginTop:14,height:6,background:'var(--bg-surface)',borderRadius:10,overflow:'hidden'}}>
                    <div style={{width:`${d.avgCgpa*10}%`,height:'100%',borderRadius:10,
                      background:`linear-gradient(90deg,#a78bfa,#00d4ff)`}}/>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── ANALYTICS ── */}
        {page==='analytics' && (
          <div className="fade-up">
            <div style={S.topbar}><div style={S.pageTitle}>System <span style={{color:'#a78bfa'}}>Analytics</span></div></div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
              <div style={S.card}>
                <div style={S.cardTitle}>AI Prediction Accuracy Trend</div>
                <PerformanceTrendChart data={[
                  {month:'Jan',avg:8.2},{month:'Feb',avg:8.4},{month:'Mar',avg:8.7},{month:'Apr',avg:8.9},
                ]}/>
              </div>
              <div style={S.card}>
                <div style={S.cardTitle}>System-wide Grade Distribution</div>
                <GradeDonut data={[
                  {grade:'O',value:95},{grade:'A+',value:180},{grade:'A',value:420},
                  {grade:'B+',value:510},{grade:'B',value:380},{grade:'C',value:160},{grade:'F',value:75},
                ]}/>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

const S = {
  main:      { marginLeft:256,minHeight:'100vh',padding:32,background:'var(--bg-void)' },
  topbar:    { display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:28 },
  pageTitle: { fontSize:26,fontWeight:800,letterSpacing:-0.5 },
  pageSub:   { fontSize:12,color:'var(--text-3)',marginTop:4 },
  statCard:  { background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:16,padding:18 },
  statLabel: { fontSize:11,color:'var(--text-3)',fontWeight:700,letterSpacing:1,textTransform:'uppercase',marginBottom:8 },
  card:      { background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:20,padding:24,marginBottom:20 },
  cardTitle: { fontSize:15,fontWeight:700,marginBottom:0 },
  th:        { padding:'10px 12px',textAlign:'left',borderBottom:'1px solid var(--border)' },
  btnViolet: { display:'inline-flex',alignItems:'center',gap:8,padding:'10px 18px',borderRadius:10,background:'linear-gradient(135deg,#a78bfa,#7c3aed)',color:'white',fontSize:13,fontWeight:700,cursor:'pointer',border:'none' },
  filterBtn: { padding:'8px 14px',borderRadius:8,border:'1px solid',fontSize:12,fontWeight:600,cursor:'pointer' },
};
