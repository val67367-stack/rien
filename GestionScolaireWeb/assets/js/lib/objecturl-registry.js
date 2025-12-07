// objecturl-registry.js — track object URLs and revoke after TTL to avoid memory leaks
(function(global){
  const registry = new Map();
  const TTL = 5 * 60 * 1000; // 5 minutes default

  function register(url, ttl){
    try{
      const t = typeof ttl === 'number' ? ttl : TTL;
      const expires = Date.now() + t;
      registry.set(url, expires);
    }catch(e){}
  }

  function revoke(url){
    try{ if(registry.has(url)){ URL.revokeObjectURL(url); registry.delete(url); return true; } }catch(e){}
    return false;
  }

  function sweep(){
    const now = Date.now();
    for(const [url,exp] of registry.entries()){
      if(exp <= now){ try{ URL.revokeObjectURL(url); }catch(e){} registry.delete(url); }
    }
  }

  // periodic cleanup
  setInterval(sweep, 60 * 1000);

  global.GSW_ObjectUrlRegistry = { register, revoke, sweep };
})(window);
