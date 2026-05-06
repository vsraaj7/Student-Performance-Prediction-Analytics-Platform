import React from 'react';
import {
  LineChart, Line, BarChart, Bar, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ScatterChart, Scatter
} from 'recharts';

const TT_STYLE = {
  backgroundColor:'#111830', border:'1px solid #1e2d52',
  borderRadius:10, fontSize:12, color:'#e8edf8'
};

// ── CGPA Trajectory (Line + Prediction dashed) ────────────────────────────
export function CGPATrajectoryChart({ data=[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{top:5,right:20,bottom:5,left:0}}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/>
        <XAxis dataKey="semester" tick={{fill:'#4a5878',fontSize:11}} tickFormatter={v=>`S${v}`}/>
        <YAxis tick={{fill:'#4a5878',fontSize:11}} domain={[6,10]}/>
        <Tooltip contentStyle={TT_STYLE}/>
        <Legend wrapperStyle={{fontSize:11,color:'#8a9bc4'}}/>
        <Line type="monotone" dataKey="actual"    name="Actual CGPA"    stroke="#00d4ff" strokeWidth={2.5} dot={{r:4,fill:'#00d4ff'}}/>
        <Line type="monotone" dataKey="predicted" name="AI Predicted"   stroke="#a78bfa" strokeWidth={2} strokeDasharray="6 4" dot={{r:3,fill:'#a78bfa'}}/>
      </LineChart>
    </ResponsiveContainer>
  );
}

// ── Subject Performance Bar ───────────────────────────────────────────────
export function SubjectBarChart({ data=[] }) {
  const COLORS = { 'A+':'#00e896','A':'#00d4ff','B+':'#ffc846','B':'#a78bfa','C':'#ff8c42','F':'#ff5577' };
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{top:5,right:10,bottom:5,left:0}}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/>
        <XAxis dataKey="name" tick={{fill:'#4a5878',fontSize:10}} interval={0}/>
        <YAxis tick={{fill:'#4a5878',fontSize:10}} domain={[0,100]}/>
        <Tooltip contentStyle={TT_STYLE}/>
        <Bar dataKey="score" radius={[6,6,0,0]}>
          {data.map((e,i)=><Cell key={i} fill={COLORS[e.grade]||'#00d4ff'}/>)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ── Radar — Subject Coverage ──────────────────────────────────────────────
export function SubjectRadarChart({ data=[], student=[], batch=[] }) {
  return (
    <ResponsiveContainer width="100%" height={250}>
      <RadarChart data={data}>
        <PolarGrid stroke="rgba(255,255,255,0.06)"/>
        <PolarAngleAxis dataKey="subject" tick={{fill:'#8a9bc4',fontSize:11}}/>
        <PolarRadiusAxis angle={90} domain={[0,100]} tick={{fill:'#4a5878',fontSize:9}}/>
        <Radar name="You"       dataKey="score"     stroke="#00d4ff" fill="#00d4ff" fillOpacity={0.15} strokeWidth={2}/>
        <Radar name="Batch Avg" dataKey="batchAvg"  stroke="#a78bfa" fill="#a78bfa" fillOpacity={0.08} strokeWidth={1.5} strokeDasharray="4 3"/>
        <Legend wrapperStyle={{fontSize:11,color:'#8a9bc4'}}/>
        <Tooltip contentStyle={TT_STYLE}/>
      </RadarChart>
    </ResponsiveContainer>
  );
}

// ── Grade Distribution Pie ────────────────────────────────────────────────
export function GradeDonut({ data=[] }) {
  const GRADE_COLORS = {'O':'#a78bfa','A+':'#00e896','A':'#00d4ff','B+':'#ffc846','B':'#ff8c42','C':'#fd8b51','F':'#ff5577'};
  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
          dataKey="value" nameKey="grade" paddingAngle={3}>
          {data.map((e,i)=><Cell key={i} fill={GRADE_COLORS[e.grade]||'#00d4ff'}/>)}
        </Pie>
        <Tooltip contentStyle={TT_STYLE} formatter={(v,n)=>[v,n]}/>
        <Legend wrapperStyle={{fontSize:10,color:'#8a9bc4'}}/>
      </PieChart>
    </ResponsiveContainer>
  );
}

// ── Attendance Monthly Bar ────────────────────────────────────────────────
export function AttendanceChart({ data=[] }) {
  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/>
        <XAxis dataKey="month" tick={{fill:'#4a5878',fontSize:10}}/>
        <YAxis tick={{fill:'#4a5878',fontSize:10}} domain={[60,100]}/>
        <Tooltip contentStyle={TT_STYLE}/>
        <Bar dataKey="attendance" name="Attendance %" radius={[6,6,0,0]}>
          {data.map((e,i)=><Cell key={i} fill={e.attendance>=75?'#00e896':'#ff5577'}/>)}
        </Bar>
        <Line type="monotone" dataKey="threshold" stroke="#ffc846" strokeDasharray="4 4" dot={false}/>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ── Semester Comparison Grouped Bar ──────────────────────────────────────
export function SemesterComparisonChart({ data=[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/>
        <XAxis dataKey="semester" tick={{fill:'#4a5878',fontSize:10}} tickFormatter={v=>`Sem ${v}`}/>
        <YAxis tick={{fill:'#4a5878',fontSize:10}} domain={[6,10]}/>
        <Tooltip contentStyle={TT_STYLE}/>
        <Legend wrapperStyle={{fontSize:11,color:'#8a9bc4'}}/>
        <Bar dataKey="yours"    name="Your CGPA"  fill="#00d4ff" radius={[4,4,0,0]} barSize={18}/>
        <Bar dataKey="average"  name="Batch Avg"  fill="#a78bfa" radius={[4,4,0,0]} barSize={18}/>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ── Model Comparison Bar ──────────────────────────────────────────────────
export function ModelComparisonChart({ data=[], metric='R2' }) {
  const MODEL_COLORS = {
    'Linear Regression':'#ffc846','Random Forest':'#00e896','SVM':'#00d4ff',
    'KNN':'#a78bfa','XGBoost':'#ff8c42','LightGBM':'#ff5577',
    'Logistic Regression':'#ffc846',
  };
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} layout="vertical" margin={{left:60,right:20}}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/>
        <XAxis type="number" tick={{fill:'#4a5878',fontSize:10}}/>
        <YAxis type="category" dataKey="model" tick={{fill:'#8a9bc4',fontSize:11}} width={140}/>
        <Tooltip contentStyle={TT_STYLE}/>
        <Bar dataKey="value" name={metric} radius={[0,6,6,0]} barSize={20}>
          {data.map((e,i)=><Cell key={i} fill={MODEL_COLORS[e.model]||'#00d4ff'}/>)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ── Performance Trend Area ────────────────────────────────────────────────
export function PerformanceTrendChart({ data=[] }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="cgpaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#00d4ff" stopOpacity={0.2}/>
            <stop offset="95%" stopColor="#00d4ff" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/>
        <XAxis dataKey="month" tick={{fill:'#4a5878',fontSize:10}}/>
        <YAxis tick={{fill:'#4a5878',fontSize:10}} domain={[6,10]}/>
        <Tooltip contentStyle={TT_STYLE}/>
        <Area type="monotone" dataKey="avg" name="Avg CGPA" stroke="#00d4ff" fill="url(#cgpaGrad)" strokeWidth={2}/>
      </AreaChart>
    </ResponsiveContainer>
  );
}

// ── Study Hours vs Score Scatter ──────────────────────────────────────────
export function StudyScoreScatter({ data=[] }) {
  return (
    <ResponsiveContainer width="100%" height={180}>
      <ScatterChart>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/>
        <XAxis dataKey="hours" name="Study hrs" tick={{fill:'#4a5878',fontSize:10}} label={{value:'Study hrs/day',fill:'#4a5878',fontSize:9,position:'insideBottom',offset:-2}}/>
        <YAxis dataKey="score" name="Score"     tick={{fill:'#4a5878',fontSize:10}}/>
        <Tooltip contentStyle={TT_STYLE}/>
        <Scatter data={data} fill="#00d4ff" opacity={0.8}/>
      </ScatterChart>
    </ResponsiveContainer>
  );
}
