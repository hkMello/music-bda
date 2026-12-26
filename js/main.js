drawList();tab('rep');
if(db.songs.length){open(db.songs[0].id);$('app').classList.remove('detail')}else show('empty');
if(location.hash==='#afinador')tab('tun');
