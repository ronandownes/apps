// Fixed fictional sample shared by the survey, charts, summaries and critique.
export const journeys = [
  [3,'Walk',8], [8,'Bus',20], [12,'Car',10], [17,'Walk',5],
  [23,'Cycle',12], [24,'Bus',28], [29,'Walk',15], [35,'Walk',10],
  [43,'Car',18], [46,'Bus',15], [53,'Bus',24], [58,'Walk',15]
].map(([id,mode,time]) => ({id,mode,time}));
export const times = journeys.map(p=>p.time).sort((a,b)=>a-b);
export const modes = journeys.reduce((counts,p)=>{counts[p.mode]++;return counts;},{Walk:0,Bus:0,Car:0,Cycle:0});
export const groupB = [6,9,10,12,16,17,19,20,21,21,24,29];
