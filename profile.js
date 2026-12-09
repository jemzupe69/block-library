(async () => {
 const config=window.BLOCK_LIBRARY_SUPABASE||{};
 const message=document.getElementById("profileMessage");
 if(!config.url||!config.anonKey||!window.supabase){message.textContent="Profile zostaną uruchomione po skonfigurowaniu Supabase.";return;}
 const client=window.supabase.createClient(config.url,config.anonKey);
 const username=new URLSearchParams(location.search).get("u");
 if(!username){message.textContent="Nie podano nazwy użytkownika.";return;}
 const {data:profile,error}=await client.from("profiles").select("username,avatar_url,downloads_count,created_at").ilike("username",username).maybeSingle();
 if(error||!profile){message.textContent="Nie znaleziono takiego profilu.";return;}
 const {data:earned}=await client.from("user_badges").select("earned_at,badges(name,description,icon)").eq("user_id",(await client.from("profiles").select("id").eq("username",profile.username).single()).data.id).order("earned_at",{ascending:true});
 document.getElementById("profileContent").hidden=false;
 document.getElementById("profileMessage").hidden=true;
 document.getElementById("profileUsername").textContent=profile.username;
 document.getElementById("profileAvatar").textContent=profile.username.slice(0,1).toUpperCase();
 document.getElementById("profileDownloads").textContent=profile.downloads_count||0;
 document.getElementById("profileBadgeCount").textContent=(earned||[]).length;
 document.getElementById("profileJoined").textContent="Dołączył(a): "+new Date(profile.created_at).toLocaleDateString("pl-PL");
 document.getElementById("profileBadges").innerHTML=(earned||[]).length?(earned||[]).map(row=>'<div class="profile-badge"><b>'+safe(row.badges?.icon||"✦")+' '+safe(row.badges?.name||"Odznaka")+'</b><small>'+safe(row.badges?.description||"")+'</small></div>').join(""):'<p class="profile-message">Ten użytkownik nie zdobył jeszcze żadnych odznak.</p>';
 function safe(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
})();