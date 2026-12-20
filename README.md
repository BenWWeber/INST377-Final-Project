# README


Project Title: 
## Music Data Visualizer

Description:

This project accesses last.fm data and shows the user's top tracks, albums, and artists from a given time period. It also keeps track of its user's top tracks and has a page showing the site's user's top tracks. It uses modern CSS and JS libraries to also display album art from the top tracks. The site is designed for all modern desktop browsers and is mostly tested in chrome and firefox.

the developer manual can be found below:

# Developer Manual

For dependancies, you will first need to install node.js. Then, you will eed to run this line in your code editor:

```
npm install express body-parser @supabase/supabase-js usa-state-validator dotenv
```

The site only has one hidden file, that being the .env file. It stores these 3 variables:

```
SUPABASE_URL
SUPABASE_KEY
LAST_FM_KEY 
```
You will need your own versions of these keys to run the site. Your last.fm account attached to the key will also need to be subscribed to pro (I would not have chosen a paid API for this project but it went paid on December 1st and I was too commited at that point).

The site also uses 2 js libraries: vanilla-tilt and grid.js. They are loaded from CDNs, so you don't need to install anything for them.

There are 2 server endpoints:

```
/addUserTracks
/getSiteTopTracks
```

addUserTracks takes a `title`, `artist`, `streams`, and user value and adds it to the database of user's streams. `title`, `artist`, and user are collectively unique, so if a row is attempting to be added with those same values, it will instead update the `streams` value and `updated_at` value.

getSiteTopTracks returns the full database, along with values for `id`, `created_at`, and `updated_at`

The biggest known issue is that right now, the itunes database that is used for getting album art gets overloaded with requests quickly if users ping it a lot quickly. Additionally, the site will stop working once I stop subscribing to last.fm pro.

Some features on the roadmap are adding site tracking for albums and artists and adding more ways to interact with the album art.