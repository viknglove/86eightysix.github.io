/* Voz neuronal Piper en español: se genera en el navegador, sin clave ni API. */
window.Neural86=(()=>{
  let lib,queue=Promise.resolve();const cache=new Map();
  const voices={dora:'es_MX-claude-high',alex:'es_MX-ald-medium',santa:'es_ES-davefx-medium'};
  const load=()=>lib??=import('https://esm.sh/@diffusionstudio/vits-web@1.0.3').catch(e=>{lib=null;throw e});
  function get(text,voice){const key=voice+'\n'+text;if(cache.has(key))return cache.get(key);
    const job=queue.then(async()=>(await load()).predict({text,voiceId:voices[voice]||voices.dora}));
    queue=job.catch(()=>{});cache.set(key,job);job.catch(()=>cache.delete(key));if(cache.size>32)cache.delete(cache.keys().next().value);return job;
  }
  return {get};
})();
