(function(){
  "use strict";
  const {safe,whenAuthReady}=window.AIA_PORTAL;
  const keyBase="aia-club:";
  const localGet=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||JSON.stringify(fallback));}catch(_){return fallback;}};
  const localSet=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
  const esc=safe;
  whenAuthReady(async function(auth){
    const user=auth.user,client=auth.client;
    const userKey=user?.id||"preview";
    const profileKey=keyBase+userKey+":profile",eventsKey=keyBase+userKey+":events",updatesKey=keyBase+userKey+":updates";
    const profileForm=document.getElementById("club-profile-form"),eventForm=document.getElementById("club-event-form"),updateForm=document.getElementById("club-update-form");
    const note=document.getElementById("club-sync-note");
    let profile=localGet(profileKey,{name:user?.user_metadata?.club_name||user?.user_metadata?.full_name||"",category:"Student club",description:"",contact:user?.email||""});
    let events=localGet(eventsKey,[]),updates=localGet(updatesKey,[]),cloudReady=false;
    if(client&&user){
      const [p,e,u]=await Promise.all([client.from("club_profiles").select("*").eq("owner_id",user.id).maybeSingle(),client.from("club_events").select("*").eq("owner_id",user.id).order("event_date",{ascending:true}),client.from("club_updates").select("*").eq("owner_id",user.id).order("created_at",{ascending:false})]);
      cloudReady=!p.error&&!e.error&&!u.error;
      if(cloudReady){if(p.data)profile={name:p.data.name,category:p.data.category,description:p.data.description,contact:p.data.contact_email};events=(e.data||[]).map(x=>({id:x.id,title:x.title,date:x.event_date,location:x.location,details:x.details}));updates=(u.data||[]).map(x=>({id:x.id,title:x.title,body:x.body,date:x.created_at}));}
    }
    profileForm.elements.name.value=profile.name||"";profileForm.elements.category.value=profile.category||"Student club";profileForm.elements.description.value=profile.description||"";profileForm.elements.contact.value=profile.contact||"";
    function refresh(){
      const name=profile.name||"your club";document.getElementById("club-name-heading").textContent=name;document.getElementById("club-meta").textContent=profile.description||"Build your club page, share events and keep your community up to date.";document.getElementById("club-update-count").textContent=updates.length;document.getElementById("club-event-count").textContent=events.length;document.getElementById("club-profile-status").textContent=profile.name?"Live":"Ready";
      document.getElementById("club-events-list").innerHTML=events.map(x=>'<article class="club-item"><strong>'+esc(x.title)+'</strong><small>'+esc(x.date||"Date to be confirmed")+(x.location?' · '+esc(x.location):'')+'</small><p>'+esc(x.details||"")+'</p></article>').join("")||'<div class="club-item"><strong>No events added yet</strong><small>Create the first event for your members.</small></div>';
      document.getElementById("club-updates-list").innerHTML=updates.map(x=>'<article class="club-item"><strong>'+esc(x.title)+'</strong><small>'+esc(x.date?new Date(x.date).toLocaleDateString():"Just now")+'</small><p>'+esc(x.body)+'</p></article>').join("")||'<div class="club-item"><strong>No announcements yet</strong><small>Your published club updates will appear here.</small></div>';
    }
    async function insert(table,payload){if(!client||!user)return false;const result=await client.from(table).insert({...payload,owner_id:user.id});return !result.error;}
    function feedback(message,ok){note.textContent=message;note.style.color=ok?"#00b96b":"#ff8a24";}
    profileForm.addEventListener("submit",async e=>{e.preventDefault();profile={name:profileForm.elements.name.value.trim(),category:profileForm.elements.category.value,description:profileForm.elements.description.value.trim(),contact:profileForm.elements.contact.value.trim()};localSet(profileKey,profile);let synced=false;if(client&&user){const r=await client.from("club_profiles").upsert({owner_id:user.id,name:profile.name,category:profile.category,description:profile.description,contact_email:profile.contact},{onConflict:"owner_id"});synced=!r.error;}refresh();feedback(synced?"Club profile saved and shared.":"Club profile saved on this device. Run club-admin-schema.sql to enable account sync.",synced);});
    eventForm.addEventListener("submit",async e=>{e.preventDefault();const row={id:crypto.randomUUID(),title:eventForm.elements.title.value.trim(),date:eventForm.elements.date.value,location:eventForm.elements.location.value.trim(),details:eventForm.elements.details.value.trim()};events.unshift(row);localSet(eventsKey,events);const synced=await insert("club_events",{title:row.title,event_date:row.date,location:row.location,details:row.details});eventForm.reset();refresh();feedback(synced?"Event added to your club calendar.":"Event saved on this device. Run club-admin-schema.sql to publish it to your account.",synced);});
    updateForm.addEventListener("submit",async e=>{e.preventDefault();const row={id:crypto.randomUUID(),title:updateForm.elements.title.value.trim(),body:updateForm.elements.body.value.trim(),date:new Date().toISOString()};updates.unshift(row);localSet(updatesKey,updates);const synced=await insert("club_updates",{title:row.title,body:row.body});updateForm.reset();refresh();feedback(synced?"Announcement published for your club.":"Announcement saved on this device. Run club-admin-schema.sql to publish it to your account.",synced);});
    document.getElementById("club-logout").addEventListener("click",async()=>{if(client)await client.auth.signOut();location.href="login.html";});
    document.getElementById("club-event-form").elements.date.value=new Date().toISOString().slice(0,10);
    const theme=document.querySelector(".theme-toggle");const saved=localStorage.getItem("aia-theme");if(saved)document.body.dataset.theme=saved;theme?.addEventListener("click",()=>{document.body.dataset.theme=document.body.dataset.theme==="dark"?"light":"dark";localStorage.setItem("aia-theme",document.body.dataset.theme);});
    const menu=document.querySelector(".menu-toggle"),nav=document.querySelector(".main-nav");menu?.addEventListener("click",()=>{const open=menu.getAttribute("aria-expanded")!=="true";menu.setAttribute("aria-expanded",String(open));nav?.classList.toggle("open",open);});
    if(!cloudReady)feedback("Local preview is ready. Add club-admin-schema.sql in Supabase to sync this club across devices.",false);refresh();
  });
})();
