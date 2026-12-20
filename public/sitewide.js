const TABLE_ROWS = 10;

async function getSiteTopTracks(){
    const response = await fetch('/getSiteTopTracks');
    const rows = await response.json();

    const tracks = [
        //{ title: '', artist: '', streams: int, unique: int }, format
    ];

    // make object for showTopTracks
    for (const track of rows) {
        // check if duplicate
        var dup = tracks.find(t => t.title == track.title && t.artist == track.artist)
        if(dup){
            console.log(`dup found: ${dup.title} by ${dup.artist}`);
            dup.streams += track.streams;
            dup.unique++;
        }
        else{
            tracks.push({ title: track.title, artist: track.artist, streams: track.streams, unique: 1 });
        }
    }

    tracks.sort((a, b) => b.streams - a.streams);

    return tracks;      
}

let trackGrid = null;
async function showTopTracks(tracks){

    const data = tracks.map(track => [
        track.title,
        track.artist,
        Number(track.streams),
        Number(track.unique)
    ]);

    // delete old grid
    if (trackGrid) {
        trackGrid.destroy();
        trackGrid = null;
    }

    trackGrid = new gridjs.Grid({
        columns: [{name: 'Title', width: '35%', sort: false},
             {name: 'Artist', width: '20%', sort: true},
              {name: 'Streams', width: '15%', sort: true},
              {name: 'Unique Listeners', width: '20%', sort: true}],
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

    const tracks = await getSiteTopTracks()

    console.log(tracks)

    showTopTracks(tracks)

    getTopArt(tracks); 
}

async function getTopArt(tracks) {

    const topTracks = new Map(); 

    for (const track of tracks) {
        const artistName = track.artist;
        const trackName = track.title;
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

async function init() {
    try {
        await loadTables();
    } finally {
        document.getElementById('loadingmsg').classList.add('hidden');
    }
}

window.onload = init;