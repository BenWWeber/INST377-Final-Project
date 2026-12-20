async function getTopTracks() {
    console.log('getting top tracks')
    await fetch('/topTracks')
        .then( (result) => result.json())
        .then( (resultJson) =>  {
            console.log(resultJson);

            const topTracks = new Map(); 

            for (const track of resultJson.tracks.track) {
                const artistName = track.artist.name;
                const trackName = track.name;
                // no duplicate artists for variety
                if (!topTracks.has(artistName)) {
                    topTracks.set(artistName, trackName);
                }
            }

            getTopArt(topTracks)

        });
}

async function getTopArt(topTracks) {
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

    document.getElementById('homeRight').append(artHolder)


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

window.onload = getTopTracks;