// vendor-chart.js — lazy loader for Chart.js from local vendor files
(function(global){
  window.loadChartJs = function(){
    if(window.Chart) return Promise.resolve(window.Chart);
    // prefer shared lazy loader if present
    if(window.GSW_util && typeof window.GSW_util.lazyLoadVendor === 'function'){
      return window.GSW_util.lazyLoadVendor('Chart','assets/vendor/chartjs/chart.min.js').then(ch=> window.Chart).catch(err=>{ console.warn('Failed to lazy-load Chart.js',err); return null; });
    }
    return new Promise((resolve,reject)=>{
      const s = document.createElement('script'); s.src = 'assets/vendor/chartjs/chart.min.js'; s.defer = true;
      s.onload = ()=> resolve(window.Chart || null);
      s.onerror = (e)=> reject(e);
      document.head.appendChild(s);
    });
  };
})(window);
