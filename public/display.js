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

async function showTopArtists(artists){

    const artistTable = document.createElement('table');
    artistTable.setAttribute('id', 'topArtistTable');

    const headerRow = document.createElement('tr');
    const nameHeader = document.createElement('th');
    const playcountHeader = document.createElement('th');
    nameHeader.textContent = 'Artist Name'
    playcountHeader.textContent = 'Play Count'
    headerRow.append(nameHeader)
    headerRow.append(playcountHeader)
    artistTable.append(headerRow)
    console.log(artists)
    artists.topartists.artist.forEach((artist) => {
        const r =  document.createElement('tr');
        const namedd = document.createElement('td');
        const playcountd = document.createElement('td');

        namedd.textContent = artist.name
        playcountd.textContent = artist.playcount

        r.append(namedd)
        r.append(playcountd)

        artistTable.append(r)
    });

    // delete old table
    const preExistingTable = document.getElementById('topArtistTable');
    if (preExistingTable) {
        preExistingTable.remove();
    }

    document.getElementById('topArtistHolder').append(artistTable)
}

async function showTopAlbums(albums){

    console.log('showing top albums')
    console.log(albums)

    const trackTable = document.createElement('table');
    trackTable.setAttribute('id', 'topAlbumTable');

    const headerRow = document.createElement('tr');
    const nameHeader = document.createElement('th');
    const artistHeader = document.createElement('th');
    const playcountHeader = document.createElement('th');
    nameHeader.textContent = 'Album Name'
    artistHeader.textContent = 'Artist Name'
    playcountHeader.textContent = 'Play Count'
    headerRow.append(nameHeader)
    headerRow.append(artistHeader)
    headerRow.append(playcountHeader)
    trackTable.append(headerRow)

    albums.topalbums.album.forEach((album) => {
        const r =  document.createElement('tr');
        const titled = document.createElement('td');
        const artistd = document.createElement('td');
        const playcountd = document.createElement('td');

        titled.textContent = album.name
        artistd.textContent = album.artist.name
        playcountd.textContent = album.playcount

        r.append(titled)
        r.append(artistd)
        r.append(playcountd)

        trackTable.append(r)
    });

    // delete old table
    const preExistingTable = document.getElementById('topAlbumTable');
    if (preExistingTable) {
        preExistingTable.remove();
    }

    document.getElementById('topAlbumHolder').append(trackTable)
}

async function showTopTracks(tracks){

    console.log(tracks)
    const trackTable = document.createElement('table');
    trackTable.setAttribute('id', 'topTrackTable');

    const headerRow = document.createElement('tr');
    const nameHeader = document.createElement('th');
    const artistHeader = document.createElement('th');
    const playcountHeader = document.createElement('th');
    nameHeader.textContent = 'Song Name'
    artistHeader.textContent = 'Artist Name'
    playcountHeader.textContent = 'Play Count'
    headerRow.append(nameHeader)
    headerRow.append(artistHeader)
    headerRow.append(playcountHeader)
    trackTable.append(headerRow)

    tracks.toptracks.track.forEach((track) => {
        const r =  document.createElement('tr');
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
    });

    // delete old table
    const preExistingTable = document.getElementById('topTrackTable');
    if (preExistingTable) {
        preExistingTable.remove();
    }

    document.getElementById('topTrackHolder').append(trackTable)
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
    var ammount = document.getElementById('ammountSelector').value;

    console.log(period, ammount)

    var topTracks = await getUserTracks(username, period, ammount); // save for db entry
    showTopAlbums( await getUserAlbums(username, period, ammount));
    showTopArtists(await getUserArtists(username, period, ammount));
    showTopTracks(topTracks);

    addUserTracks(topTracks);
}


async function addUserTracks(tracks) {

    tracks.toptracks.track.forEach( async (track) => {

        title = track.name
        artist = track.artist.name
        playcount = track.playcount

        await fetch(`/addUserTracks`, {
            method: 'POST',
            body: JSON.stringify({ // NOT DONE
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




window.onload = loadTables();