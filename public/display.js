const params = new URLSearchParams(window.location.search);
const username = params.get('username');
const TABLE_ROWS = 10;


async function getUserTracks(username, period, limit) {

    const params = new URLSearchParams({ username, period, limit });
    const response = await fetch(`/userTopTracks?${params}`);
    const data = await response.json();

    return data;
}

async function getUserAlbums(username, period, limit) {

    const params = new URLSearchParams({ username, period, limit });
    const response = await fetch(`/userTopAlbums?${params}`);
    const data = await response.json();

    return data;
}

async function getUserArtists(username, period, limit) {

    const params = new URLSearchParams({ username, period, limit });
    const response = await fetch(`/userTopArtists?${params}`);
    const data = await response.json();

    return data;
}

let artistGrid = null;
async function showTopArtists(artists){

    const data = artists.topartists.artist.map(artist => [
        artist.name,
        Number(artist.playcount)
    ]);

    // delete old grid
    if (artistGrid) {
        artistGrid.destroy();
        artistGrid = null;
    }

    artistGrid = new gridjs.Grid({
        columns: [
            {name: 'Artist Name', width: '80%'}, 
            {name:'Streams', width: '20%'}],
        data: data,
        width:'100%',
        pagination: { limit: TABLE_ROWS },
        search: false,
        sort: false
    });

    artistGrid.render(document.getElementById('topArtistHolder'));
}

let albumGrid = null;
async function showTopAlbums(albums){

    const data = albums.topalbums.album.map(album => [
        album.name,
        album.artist.name,
        Number(album.playcount)
    ]);

    // delete old grid
    if (albumGrid) {
        albumGrid.destroy();
        albumGrid = null;
    }

    albumGrid = new gridjs.Grid({
        columns: [
            {name: 'Title', width: '50%', sort: false},
             {name: 'Artist', width: '35%', sort: true},
              {name: 'Streams', width: '15%', sort: true}],
        data: data,
        width:'100%',
        pagination: { limit: TABLE_ROWS },
        search: false
    });

    albumGrid.render(document.getElementById('topAlbumHolder'));
}

let trackGrid = null;
async function showTopTracks(tracks){

    const data = tracks.toptracks.track.map(track => [
        track.name,
        track.artist.name,
        Number(track.playcount)
    ]);

    // delete old grid
    if (trackGrid) {
        trackGrid.destroy();
        trackGrid = null;
    }

    trackGrid = new gridjs.Grid({
        columns: [{name: 'Title', width: '50%', sort: false},
             {name: 'Artist', width: '35%', sort: true},
              {name: 'Streams', width: '15%', sort: true}],
        data: data,
        width:'100%',
        pagination: { limit: TABLE_ROWS },
        search: false,
    });

    trackGrid.render(document.getElementById('topTrackHolder'));
}

async function getAlbumArt(song, artist) {
    // last fm album art links dont work anymore so were using the itunes api
    const searchTerm = encodeURIComponent(`${song} ${artist}`);
    const url = `https://itunes.apple.com/search?term=${searchTerm}&entity=song&limit=5`;

    try{
        const response = await fetch(url);
        const data = await response.json();

        // if we dont get anything
        if (data.resultCount === 0) return null;

        var art = data.results[0].artworkUrl100;
        art = art.replaceAll("100", "1000"); // switch 100x100 to 1000x1000 for higher res art

        return art;
    }
    catch{
        return false;
    }
}

async function loadTables(){
    var period = document.getElementById('periodSelector');
    var periodVal = period.value;
    var periodText = period.options[period.selectedIndex].text;

    //var amount = document.getElementById('amountSelector').value;
    var amount = 200;

    console.log(period, amount)

    var topTracks = await getUserTracks(username, periodVal, amount); // save for art 
    showTopAlbums( await getUserAlbums(username, periodVal, amount));
    showTopArtists(await getUserArtists(username, periodVal, amount));
    showTopTracks(topTracks);

    getTopArt(topTracks);


    const greetingHolder = document.getElementById('userGreeting');
    if(periodText == 'Overall'){
        greetingHolder.textContent = `${username}'s all time listening stats`;
    }
    else{
        greetingHolder.textContent = `${username}'s listening stats over the last ${periodText.toLowerCase()}`;
    }
}

async function getTopArt(resultJson) {

    const topTracks = new Map(); 

    console.log('result json', resultJson)
    for (const track of resultJson.toptracks.track) {
        const artistName = track.artist.name;
        const trackName = track.name;
        // no duplicate artists for variety
        if (!topTracks.has(artistName)) {
            topTracks.set(artistName, trackName);
        }
    }

    var artCap = 20;
    var numArt = 0;
    const artHolder = document.createElement('div');
    artHolder.setAttribute('class', 'track');
    for (const [artist, track] of topTracks) {
        artUrl = await getAlbumArt(track, artist)

        if(artUrl && numArt < artCap){ // cap art to not get rate limited
            numArt++;
            const art = document.createElement('img');
            art.setAttribute('src', artUrl);
            artHolder.append(art)

            VanillaTilt.init(art, {
                max: 10,     
                scale: 1.05, 
                speed: 700, 
                glare: true,
                'max-glare': 0.3,
            });

        }

    }
    document.getElementById('displayRight').replaceChildren()// remove old art if its there
    document.getElementById('displayRight').append(artHolder)
}

async function addUserTracks(tracks) {

    tracks.toptracks.track.forEach( async (track) => {

        title = track.name
        artist = track.artist.name
        playcount = track.playcount

        await fetch(`/addUserTracks`, {
            method: 'POST',
            body: JSON.stringify({
            title: `${title}`,
            artist: `${artist}`,
            streams: `${playcount}`,
            user: username
            }),
            headers: {
            'content-type': 'application/json',
            },
        }).then((result) => result.json());

    });

}

async function init() {
    try {
        const tracks = await getUserTracks(username, 'overall', 200);

        addUserTracks(tracks);
        await loadTables(tracks);
    } finally {
        document.getElementById('loadingmsg').classList.add('hidden');
    }
}

window.onload = init;