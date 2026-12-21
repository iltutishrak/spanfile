// All names, records, rules and amounts are fictional. Snapshots represent full packets.
const cases = [
  {
    id:'C', name:'Alder Formworks', region:'Virginia', line:'Concrete subcontractor', ref:'SF-104',
    task:'Annual contractor renewal', message:'C01',
    story:'The broker adds a forming crew after initial review. Does the total reconcile to the schedule?',
    before:{annual:3200000,rows:[['VA','Concrete',2800000],['NC','Forming',400000]]},
    change:{annual:3600000}, after:{annual:3600000,rows:[['VA','Concrete',2800000],['NC','Forming',800000]]},
    evidence:'Signed wage statement and payroll by state and trade',
    request:'Please send the revised signed payroll total and state-by-trade breakdown for the same annual period.'
  },
  {
    id:'H',name:'Junction 18',region:'Texas',line:'Interstate reconstruction',ref:'SF-208',
    task:'Project liability placement',message:'H01',
    story:'A project moves from one contractor to a joint venture. Do the application and executed agreement cover the same applicant?',
    before:{applicant:'North Fork Paving LLC',agreement:'North Fork Paving LLC',limit:10000000,attachment:10000000},
    change:{applicant:'Junction 18 JV LLC'},after:{applicant:'Junction 18 JV LLC',agreement:'Junction 18 JV LLC',limit:10000000,attachment:10000000},
    evidence:'Application, executed agreement and proposed layer',
    request:'Please send the revised application and executed agreement naming the same legal entity for this project.'
  },
  {
    id:'S',name:'Mesa Two Solar',region:'Arizona',line:'Operating solar portfolio',ref:'SF-315',
    task:'Midterm change request',message:'S01',
    story:'The operator asks to add a battery installation. Which site does its response plan cover?',
    before:{site:'Mesa Two',solarMW:85,batteryMWh:0,responseSite:null},
    change:{batteryMWh:40},
    after:{site:'Mesa Two',solarMW:85,batteryMWh:40,responseSite:'Mesa Two'},
    evidence:'Asset register and site-specific emergency plan',
    request:'Please send the updated asset register, battery capacity in MWh and a response plan for Mesa Two.'
  }
];
if(typeof module!=='undefined') module.exports=cases;
