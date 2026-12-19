const params = new URLSearchParams(window.location.search);
const username = params.get('username');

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
        columns: ['Artist Name', 'Play Count'],
        data: data,
        pagination: { limit: 10 },
        search: true,
        sort: true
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
        columns: ['Title', 'Artist', 'Play Count'],
        data: data,
        pagination: { limit: 10 },
        search: true,
        sort: true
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
        columns: ['Title', 'Artist', 'Play Count'],
        data: data,
        pagination: { limit: 10 },
        search: true,
        sort: true
    });

    trackGrid.render(document.getElementById('topTrackHolder'));
}

async function getAlbumArt(song, artist) {
    // last fm album art links dont work anymore so were using the itunes api
    const searchTerm = encodeURIComponent(`${song} ${artist}`);
    const url = `https://itunes.apple.com/search?term=${searchTerm}&entity=song&limit=5`;

    const response = await fetch(url);
    const data = await response.json();

    // if we dont get anything
    if (data.resultCount === 0) return null;

    var art = data.results[0].artworkUrl100;
    art = art.replaceAll("100", "1000"); // switch 100x100 to 1000x1000 for higher res art

    return art;
}

async function loadTables(){
    var period = document.getElementById('periodSelector').value;
    //var amount = document.getElementById('amountSelector').value;
    var amount = 200;

    console.log(period, amount)

    var topTracks = await getUserTracks(username, period, amount); // save for art 
    showTopAlbums( await getUserAlbums(username, period, amount));
    showTopArtists(await getUserArtists(username, period, amount));
    showTopTracks(topTracks);

    getTopArt(topTracks);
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

    const artHolder = document.createElement('div');
    artHolder.setAttribute('class', 'track');
    for (const [artist, track] of topTracks) {
        artUrl = await getAlbumArt(track, artist)
        console.log(artUrl)

        if(artUrl){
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

    document.getElementById('displayRight').append(artHolder)
}


async function addArt(tracks){
    console.log(tracks)

    var artists = [];

    tracks.toptracks.track.forEach(async (track) => {
        // only one img per artist
        if(!artists.includes(track.artist.name)){

                for (const [artist, track] of topTracks) {
                    artUrl = await getAlbumArt(track, artist)

                    if(artUrl){
                        artists.push(track.artist.name)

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

            artists.push(track.artist.name)
            const img = document.createElement('img');
            const titled = document.createElement('td');
            const artistd = document.createElement('td');
            const playcountd = document.createElement('td');

            titled.textContent = track.name
            artistd.textContent = track.artist.name
            playcountd.textContent = track.playcount

            r.append(titled)
            r.append(artistd)
            r.append(playcountd)

            trackTable.append(r)
        }
    });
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




window.onload = loadTables;



//window.onload = addUserTracks(await getUserTracks(username, 'overall', 10));