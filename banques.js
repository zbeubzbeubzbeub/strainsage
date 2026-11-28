/* Logos des banques de graines (assets/banques/, copiés d'OG's Farm) à côté du nom du breeder, chat et admin.
   Rapprochement nom → banque : GSTCore.banqueSlug (gst-core.js). Breeder inconnu, index absent ou image manquante :
   aucun logo, le nom reste en texte.
   shortcut: synchrone, rien n'est redessiné à l'arrivée de index.json ; les cartes et tableaux arrivent après lui en pratique. */
(function(){
  var IDX=null,memo=Object.create(null);
  fetch('assets/banques/index.json').then(function(r){return r.ok?r.json():null;}).then(function(d){IDX=d;}).catch(function(){});
  function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
  // toutes les banques reconnues (deux pour « Geneseeds y Nemeseeds ») ; slug() : la première, ou null
  function slugs(b){
    if(!IDX||!b||!window.GSTCore)return [];
    return b in memo?memo[b]:(memo[b]=GSTCore.banqueSlugs(b,IDX));
  }
  function slug(b){return slugs(b)[0]||null;}
  // h : hauteur du cadre en px, largeur 2,5 × h ; fond fixe choisi pour chaque logo, lisible dans les deux thèmes
  function logo(b,h){
    h=h||22;var w=Math.round(h*2.5);
    return slugs(b).map(function(s){var e=IDX[s];return '<span class="bq-logo bq-'+(e.fond==='clair'?'clair':'sombre')+'" style="width:'+w+'px;height:'+h+'px">'+
      '<img src="assets/banques/'+esc(e.fichier)+'" alt="'+esc(e.nom)+'" width="'+(w-6)+'" height="'+(h-6)+'" loading="lazy" decoding="async" onerror="this.parentNode.remove()"></span>';}).join('');
  }
  // logo + nom insécables (listes, cellules) ; sans logo : le nom seul, échappé
  function nom(b,h){var l=logo(b,h);return l?'<span class="bq-item">'+l+esc(b)+'</span>':esc(b);}
  window.Banques={logo:logo,nom:nom,slug:slug,pret:function(){return !!IDX;}};
})();
