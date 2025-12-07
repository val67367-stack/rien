// Gestion simple des données en localStorage pour prototype
(function(){
  const KEY = 'gsw_data_v1';

  function seed(){
    if(localStorage.getItem(KEY)) return;
    const data = {
      users:[
        {id:1,username:'admin',password:'admin',role:'admin',name:'Administrateur'},
        {id:2,username:'prof1',password:'prof123',role:'prof',name:'Mme Dupont'},
        {id:3,username:'eleve1',password:'eleve123',role:'eleve',name:'Jean Martin',classId:1},
        {id:4,username:'parent1',password:'parent123',role:'parent',name:'M. Martin',childId:3}
      ],
      classes:[{id:1,name:'6ème A',teacherId:2}],
      timetable:[{userId:3,entries:[{day:'Lundi',time:'09:00',subject:'Maths'},{day:'Mardi',time:'10:00',subject:'Français'}]}],
      notes:[{id:1,studentId:3,subject:'Maths',value:14,teacherId:2,date:'2025-09-01'}],
      absences:[{id:1,studentId:3,date:'2025-10-10',type:'absence',reason:'maladie'}],
      devoirs:[{id:1,classId:1,title:'Exercice 1',description:'Exercises chapitre 1',due:'2025-12-10',createdBy:2,doneBy:[ ] }],
      messages:[{id:1,from:2,to:4,subject:'RDV parents',body:'Pouvez-vous venir vendredi?',date:'2025-11-01'}]
    };
    localStorage.setItem(KEY,JSON.stringify(data));
  }

  function get(){
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  }
  function save(d){
    localStorage.setItem(KEY,JSON.stringify(d));
  }

  // API basique
  window.GSW_data = {
    init: seed,
    getAll: get,
    saveAll: save,
    findUserByUsername: function(username){
      const d=get(); return (d.users||[]).find(u=>u.username===username);
    },
    getUsers: function(){ const d=get(); return d.users||[]; },
    getNotes: function(){ const d=get(); return d.notes||[]; },
    getAbsences: function(){ const d=get(); return d.absences||[]; },
    getDevoirs: function(){ const d=get(); return d.devoirs||[]; },
    getTimetable: function(){ const d=get(); return d.timetable||[]; },
    // Rendus (stockage séparé, clef: travel_gsw_devoirs_rendus)
    getRendus: function(){
      // always return a Promise resolving to an array
      if(window.GSW_DB && window.GSW_DB.getRendus) return Promise.resolve(window.GSW_DB.getRendus()).then(r=>r||[]);
      try{ const list = JSON.parse(localStorage.getItem('travel_gsw_devoirs_rendus')||'[]'); return Promise.resolve(list); }catch(e){ return Promise.resolve([]); }
    },
    addRendu: function(rendu){
      if(window.GSW_DB && window.GSW_DB.addRendu) return Promise.resolve(window.GSW_DB.addRendu(rendu));
      try{
        const list = JSON.parse(localStorage.getItem('travel_gsw_devoirs_rendus')||'[]');
        list.push(rendu);
        localStorage.setItem('travel_gsw_devoirs_rendus',JSON.stringify(list));
        return Promise.resolve(true);
      }catch(e){ return Promise.reject(e); }
    },
    getRendusByDevoir: function(devoirId){
      if(window.GSW_DB && window.GSW_DB.getRendusByDevoir) return Promise.resolve(window.GSW_DB.getRendusByDevoir(devoirId)).then(r=>r||[]);
      try{ const list = JSON.parse(localStorage.getItem('travel_gsw_devoirs_rendus')||'[]'); return Promise.resolve(list.filter(r=>String(r.devoirId)===String(devoirId))); }catch(e){ return Promise.resolve([]); }
    },
    deleteRendu: function(id){
      if(window.GSW_DB && window.GSW_DB.deleteRendu) return Promise.resolve(window.GSW_DB.deleteRendu(id));
      try{
        const list = JSON.parse(localStorage.getItem('travel_gsw_devoirs_rendus')||'[]');
        const idx = list.findIndex(r=>String(r.id)===String(id));
        if(idx===-1) return Promise.resolve(false);
        list.splice(idx,1);
        localStorage.setItem('travel_gsw_devoirs_rendus',JSON.stringify(list));
        return Promise.resolve(true);
      }catch(e){ return Promise.reject(e); }
    },
    update: function(cb){ const d=get(); cb(d); save(d); }
  };

  window.GSW_initSeed = seed;
})();
