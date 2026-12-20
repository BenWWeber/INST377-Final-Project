const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const { isValidStateAbbreviation } = require('usa-state-validator');
const dotenv = require('dotenv');

const app = express();
const port = 3000;
dotenv.config();


app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

app.get('/customer_info', (req, res) => {
  res.sendFile('public/customer_info.html', { root: __dirname });
});

app.get('/about', (req, res) => {
  res.sendFile('public/about.html', { root: __dirname });
});

app.get('/site_stats', (req, res) => {
  res.sendFile('public/site_stats.html', { root: __dirname });
});

app.get('/help', (req, res) => {
  res.sendFile('public/help.html', { root: __dirname });
});

app.get('/display', (req, res) => {
  res.sendFile('public/display.html', { root: __dirname });
});

app.get('/', (req, res) => {
  res.sendFile('public/home.html', { root: __dirname });
});

app.get('/customers', async (req, res) => {
  console.log('Attempting to get all Customers');

  const { data, error } = await supabase.from('customer').select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to retrieve your data',
    });
  } else {
    console.log(`Recieved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.get('/topTracks', async (req, res) => {
  console.log('getting lastfm top tracks');
  const LASTFM_URL = `https://ws.audioscrobbler.com/2.0/?method=chart.gettoptracks&api_key=${process.env.LAST_FM_KEY}&format=json`

  const response = await fetch(LASTFM_URL);
  const data = await response.json();

  //console.log(`Recieved Data: ${data.json()}`);
  res.json(data);
});

app.get('/userTopTracks', async (req, res) => {
  console.log('getting users lastfm top tracks');
  const user = req.query.username
  const period = req.query.period
  const limit = req.query.limit

  const LASTFM_URL =`https://ws.audioscrobbler.com/2.0/?method=user.getTopTracks&user=${user}&period=${period}&limit=${limit}&api_key=${process.env.LAST_FM_KEY}&format=json`

  const response = await fetch(LASTFM_URL);
  const data = await response.json();

  res.json(data);
});

app.get('/userTopAlbums', async (req, res) => {
  console.log('getting users lastfm top albums');
  const user = req.query.username
  const period = req.query.period
  const limit = req.query.limit

  const LASTFM_URL =`https://ws.audioscrobbler.com/2.0/?method=user.getTopAlbums&user=${user}&period=${period}&limit=${limit}&api_key=${process.env.LAST_FM_KEY}&format=json`

  const response = await fetch(LASTFM_URL);
  const data = await response.json();

  res.json(data);
});

app.get('/userTopArtists', async (req, res) => {
  console.log('getting users lastfm top artists');
  const user = req.query.username
  const period = req.query.period
  const limit = req.query.limit

  const LASTFM_URL =`https://ws.audioscrobbler.com/2.0/?method=user.getTopArtists&user=${user}&period=${period}&limit=${limit}&api_key=${process.env.LAST_FM_KEY}&format=json`

  const response = await fetch(LASTFM_URL);
  const data = await response.json();

  res.json(data);
});

app.post('/addUserTracks', async (req, res) => {
  console.log('Attempting to add user\'s top tracks');
  console.log(`Request: ${JSON.stringify(req.body)}`);

  const title = req.body.title;
  const artist = req.body.artist;
  const user = req.body.user;
  const streams = req.body.streams;


  const { data, error } = await supabase
    .from('usertoptracks')
    .upsert([
      {
        title: title,
        artist: artist,
        user: user,
        streams: streams,
        updated_at: new Date().toISOString(),
      }
    ],
    { onConflict: 'title, artist, user' }
    )
    .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to save your data',
    });
  } else {
    console.log(`Saved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.get('/getSiteTopTracks', async (req, res) => {
  console.log('Attempting to get sites top tracks');

  const { data, error } = await supabase.from('usertoptracks').select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to retrieve your data',
    });
  } else {
    console.log(`Recieved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.post('/customer', async (req, res) => {
  console.log('Attempting to add Customer');
  console.log(`Request: ${JSON.stringify(req.body)}`);

  const firstName = req.body.firstName;
  const lastName = req.body.lastName;
  const state = req.body.state;

  if (!isValidStateAbbreviation(state)) {
    console.log(`State: ${state} is Invalid`);
    res.statusCode = 400;
    res.json({
      message: `${state} is not a valid 2 Letter Abbreviation for a state`,
    });
    return;
  }

  const { data, error } = await supabase
    .from('customer')
    .insert([
      {
        customer_first_name: firstName,
        customer_last_name: lastName,
        customer_state: state,
      },
    ])
    .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to save your data',
    });
  } else {
    console.log(`Saved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.listen(port, () => {
  console.log(`App is available on port: ${port}`);
});