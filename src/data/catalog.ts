import type { Service } from './types.ts';

/**
 * The catalogue. Only services that own, license or publish what they show,
 * plus apps for playing and tracking media you already have.
 */
export const CATALOG: Service[] = [
  // ── Films & shows ────────────────────────────────────────────────
  { id: 'netflix', name: 'Netflix', url: 'https://www.netflix.com/', kind: 'shows', price: 'paid', regions: 'world', blurb: 'The biggest slate of original series, with strong Hindi, Tamil and Korean shelves.', cost: 'Monthly plan', tags: ['originals', 'korean', 'hindi'] },
  { id: 'primevideo', name: 'Prime Video', url: 'https://www.primevideo.com/', kind: 'shows', price: 'paid', regions: 'world', blurb: 'Originals and films included with Prime, plus a store for renting new releases.', cost: 'Included with Prime; rentals extra', tags: ['originals', 'hindi', 'rentals'] },
  { id: 'jiohotstar', name: 'JioHotstar', url: 'https://www.hotstar.com/in', kind: 'shows', price: 'mixed', regions: ['in'], blurb: 'Disney, HBO, Star serials and live cricket for India under one roof.', cost: 'Some viewing free; plans unlock the rest', tags: ['cricket', 'disney', 'hbo', 'hindi'] },
  { id: 'disney', name: 'Disney+', url: 'https://www.disneyplus.com/', kind: 'shows', price: 'paid', regions: ['us', 'gb'], blurb: 'Disney, Pixar, Marvel, Star Wars and National Geographic.', cost: 'Monthly plan', tags: ['family', 'marvel', 'star wars'] },
  { id: 'hbomax', name: 'HBO Max', url: 'https://www.hbomax.com/', kind: 'shows', price: 'paid', regions: ['us', 'gb'], blurb: 'HBO series and Warner films. In India these stream on JioHotstar.', cost: 'Monthly plan', tags: ['hbo', 'drama', 'dc'] },
  { id: 'appletv', name: 'Apple TV', url: 'https://tv.apple.com/', kind: 'shows', price: 'paid', regions: 'world', blurb: 'A small library that is almost entirely originals, made at high quality.', cost: 'Monthly plan', tags: ['originals', 'sci-fi'] },
  { id: 'hulu', name: 'Hulu', url: 'https://www.hulu.com/', kind: 'shows', price: 'paid', regions: ['us'], blurb: 'Next-day network TV and FX series in the US.', cost: 'Monthly plan', tags: ['fx', 'network tv'] },
  { id: 'paramount', name: 'Paramount+', url: 'https://www.paramountplus.com/', kind: 'shows', price: 'paid', regions: ['us', 'gb'], blurb: 'Star Trek, Showtime, CBS and the Paramount film library.', cost: 'Monthly plan', tags: ['star trek', 'showtime'] },
  { id: 'peacock', name: 'Peacock', url: 'https://www.peacocktv.com/', kind: 'shows', price: 'paid', regions: ['us'], blurb: 'NBC and Bravo shows, Universal films and live US sport.', cost: 'Monthly plan', tags: ['nbc', 'universal', 'sport'] },
  { id: 'mgm', name: 'MGM+', url: 'https://www.mgmplus.com/', kind: 'shows', price: 'paid', regions: ['us'], blurb: 'Originals and a rotating run of MGM and studio films.', cost: 'Monthly plan', tags: ['films'] },
  { id: 'amc', name: 'AMC+', url: 'https://www.amcplus.com/', kind: 'shows', price: 'paid', regions: ['us'], blurb: 'The Walking Dead universe, Anne Rice adaptations and IFC films.', cost: 'Monthly plan', tags: ['drama', 'horror'] },
  { id: 'shudder', name: 'Shudder', url: 'https://www.shudder.com/', kind: 'shows', price: 'paid', regions: ['us', 'gb'], blurb: 'Nothing but horror, chosen by people who love it.', cost: 'Monthly plan', tags: ['horror', 'thriller'] },
  { id: 'viki', name: 'Viki', url: 'https://www.viki.com/', kind: 'shows', price: 'mixed', regions: 'world', blurb: 'Korean, Chinese and Japanese drama with fan-made subtitles in dozens of languages.', cost: 'Free with ads; pass for the newest shows', tags: ['korean', 'chinese', 'drama', 'romance'] },
  { id: 'mubi', name: 'MUBI', url: 'https://mubi.com/', kind: 'shows', price: 'paid', regions: 'world', blurb: 'Hand-picked arthouse and festival cinema.', cost: 'Monthly plan', tags: ['arthouse', 'festival'] },
  { id: 'criterion', name: 'Criterion Channel', url: 'https://www.criterionchannel.com/', kind: 'shows', price: 'paid', regions: ['us'], blurb: 'Restored classics, director retrospectives and the extras to go with them.', cost: 'Monthly plan', tags: ['classics', 'arthouse'] },
  { id: 'curiosity', name: 'Curiosity Stream', url: 'https://curiositystream.com/', kind: 'shows', price: 'paid', regions: 'world', blurb: 'Science, history and nature documentaries.', cost: 'Monthly or yearly plan', tags: ['documentary', 'science'] },
  { id: 'sonyliv', name: 'Sony LIV', url: 'https://www.sonyliv.com/', kind: 'shows', price: 'mixed', regions: ['in'], blurb: 'Scam 1992, Sony TV shows and live cricket and football.', cost: 'Some viewing free; plans unlock the rest', tags: ['hindi', 'cricket', 'football'] },
  { id: 'zee5', name: 'ZEE5', url: 'https://www.zee5.com/', kind: 'shows', price: 'mixed', regions: ['in', 'us', 'gb'], blurb: 'Films and serials in a dozen Indian languages, plus live Zee channels.', cost: 'Some viewing free; plans unlock the rest', tags: ['hindi', 'tamil', 'bengali', 'marathi'] },
  { id: 'mxplayer', name: 'Amazon MX Player', url: 'https://www.mxplayer.in/', kind: 'shows', price: 'free', regions: ['in'], blurb: 'Hindi web series, reality shows and dubbed international drama.', cost: 'Free with ads', tags: ['hindi', 'web series', 'dubbed'] },
  { id: 'waves', name: 'WAVES', url: 'https://www.wavespb.com/', kind: 'shows', price: 'mixed', regions: ['in'], blurb: 'The public broadcaster’s app: Doordarshan classics, Akashvani radio and live channels.', cost: 'Mostly free', tags: ['doordarshan', 'classics', 'live channels'] },
  { id: 'aha', name: 'aha', url: 'https://www.aha.video/', kind: 'shows', price: 'paid', regions: ['in', 'us'], blurb: 'Telugu and Tamil only: films, originals and chat shows.', cost: 'Monthly or yearly plan', tags: ['telugu', 'tamil'] },
  { id: 'sunnxt', name: 'Sun NXT', url: 'https://www.sunnxt.com/', kind: 'shows', price: 'paid', regions: ['in', 'us', 'gb'], blurb: 'The Sun network’s films and serials in Tamil, Telugu, Malayalam and Kannada.', cost: 'Monthly or yearly plan', tags: ['tamil', 'telugu', 'malayalam', 'kannada'] },
  { id: 'hoichoi', name: 'hoichoi', url: 'https://www.hoichoi.tv/', kind: 'shows', price: 'paid', regions: 'world', blurb: 'Bengali films and original series.', cost: 'Monthly or yearly plan', tags: ['bengali'] },
  { id: 'tubi', name: 'Tubi', url: 'https://tubitv.com/', kind: 'shows', price: 'free', regions: ['us', 'gb'], blurb: 'A huge free library, best for cult films, crime and B-movies.', cost: 'Free with ads', tags: ['cult', 'horror', 'crime'] },
  { id: 'pluto', name: 'Pluto TV', url: 'https://pluto.tv/', kind: 'shows', price: 'free', regions: ['us', 'gb'], blurb: 'Hundreds of always-on channels, some devoted to a single show.', cost: 'Free with ads', tags: ['channels', 'classics'] },
  { id: 'plex', name: 'Plex', url: 'https://watch.plex.tv/', kind: 'shows', price: 'mixed', regions: 'world', blurb: 'Free films and channels, and a media server for your own files.', cost: 'Streaming is free with ads; server extras are paid', tags: ['media server', 'channels'] },
  { id: 'roku', name: 'The Roku Channel', url: 'https://therokuchannel.roku.com/', kind: 'shows', price: 'free', regions: ['us', 'gb'], blurb: 'Free films, live channels and Roku originals. You don’t need a Roku.', cost: 'Free with ads', tags: ['channels', 'originals'] },
  { id: 'kanopy', name: 'Kanopy', url: 'https://www.kanopy.com/', kind: 'shows', price: 'free', regions: ['us', 'gb'], blurb: 'Arthouse, documentary and classic film through your library or university.', cost: 'Free with a participating library card', tags: ['arthouse', 'documentary', 'library'] },
  { id: 'hoopla', name: 'hoopla', url: 'https://www.hoopladigital.com/', kind: 'shows', price: 'free', regions: ['us'], blurb: 'Films, TV, comics and audiobooks to borrow with no waiting list.', cost: 'Free with a participating library card', tags: ['library', 'comics', 'audiobooks'] },
  { id: 'archive', name: 'Internet Archive', url: 'https://archive.org/details/movies', kind: 'shows', price: 'free', regions: 'world', blurb: 'Silent films, newsreels, home movies and other public-domain cinema.', cost: 'Free, no account', tags: ['public domain', 'classics', 'silent'] },
  { id: 'iplayer', name: 'BBC iPlayer', url: 'https://www.bbc.co.uk/iplayer', kind: 'shows', price: 'free', regions: ['gb'], blurb: 'Everything the BBC makes, live and on demand.', cost: 'Free, but a UK TV Licence is required', tags: ['bbc', 'documentary', 'drama'] },
  { id: 'itvx', name: 'ITVX', url: 'https://www.itv.com/', kind: 'shows', price: 'mixed', regions: ['gb'], blurb: 'British drama, reality and live ITV channels.', cost: 'Free with ads; Premium removes them', tags: ['drama', 'reality'] },
  { id: 'channel4', name: 'Channel 4', url: 'https://www.channel4.com/', kind: 'shows', price: 'mixed', regions: ['gb'], blurb: 'Film4, sharp comedy and Walter Presents drama from around the world.', cost: 'Free with ads; paid tier removes most of them', tags: ['comedy', 'film4', 'world drama'] },
  { id: 'pbs', name: 'PBS', url: 'https://www.pbs.org/', kind: 'shows', price: 'mixed', regions: ['us'], blurb: 'Nova, Frontline, Masterpiece and Ken Burns.', cost: 'Many episodes free; Passport comes with a station donation', tags: ['documentary', 'science', 'history'] },
  { id: 'nfb', name: 'NFB', url: 'https://www.nfb.ca/', kind: 'shows', price: 'free', regions: 'world', blurb: 'Decades of award-winning animation and documentary from Canada’s national film board.', cost: 'Free, no account', tags: ['animation', 'documentary', 'shorts'] },

  // ── Anime ────────────────────────────────────────────────────────
  { id: 'crunchyroll', name: 'Crunchyroll', url: 'https://www.crunchyroll.com/', kind: 'anime', price: 'paid', regions: 'world', blurb: 'The widest simulcast line-up, with Hindi, Tamil and Telugu dubs in India.', cost: 'Monthly plan; the free tier ended in 2025', tags: ['simulcast', 'dubbed', 'hindi'] },
  { id: 'hidive', name: 'HIDIVE', url: 'https://www.hidive.com/', kind: 'anime', price: 'paid', regions: ['us', 'gb'], blurb: 'Exclusive simulcasts and uncut deep cuts.', cost: 'Monthly plan', tags: ['simulcast', 'dubbed', 'uncut'] },
  { id: 'museindia', name: 'Muse India', url: 'https://www.youtube.com/channel/UCYYhAzgWuxPauRXdPpLAX3Q', kind: 'anime', price: 'free', regions: ['in'], blurb: 'Full licensed series on YouTube, some dubbed in Hindi.', cost: 'Free on YouTube, with ads', tags: ['youtube', 'hindi', 'dubbed'] },
  { id: 'museasia', name: 'Muse Asia', url: 'https://www.youtube.com/@MuseAsia', kind: 'anime', price: 'free', regions: ['in'], blurb: 'Licensed simulcasts on YouTube for South and Southeast Asia.', cost: 'Free on YouTube, with ads', tags: ['youtube', 'simulcast'] },
  { id: 'anione', name: 'Ani-One Asia', url: 'https://www.youtube.com/@AniOneAsia', kind: 'anime', price: 'mixed', regions: ['in'], blurb: 'Seasonal anime with English subtitles, posted soon after Japan.', cost: 'Free on YouTube; membership for some shows', tags: ['youtube', 'simulcast'] },
  { id: 'itsanime', name: 'It’s Anime', url: 'https://www.youtube.com/@ItsAnimeJP', kind: 'anime', price: 'free', regions: 'world', blurb: 'Whole seasons and marathons from REMOW, subtitled in several languages.', cost: 'Free on YouTube, with ads', tags: ['youtube', 'marathons'] },
  { id: 'gundaminfo', name: 'GundamInfo', url: 'https://www.youtube.com/@GundamInfo', kind: 'anime', price: 'free', regions: 'world', blurb: 'The official Gundam channel, with full episodes on rotation.', cost: 'Free on YouTube, with ads', tags: ['youtube', 'mecha', 'gundam'] },
  { id: 'retrocrush', name: 'RetroCrush', url: 'https://www.retrocrush.tv/', kind: 'anime', price: 'mixed', regions: ['us', 'gb'], blurb: 'Classic anime from the seventies to the nineties.', cost: 'Free with ads; paid tier removes them', tags: ['classics', 'retro', 'dubbed'] },

  // ── Comics & manga ───────────────────────────────────────────────
  { id: 'mangaplus', name: 'MANGA Plus', url: 'https://mangaplus.shueisha.co.jp/', kind: 'comics', price: 'mixed', regions: 'world', blurb: 'Shueisha’s own reader: One Piece and Jump series the day they come out in Japan.', cost: 'First and latest chapters free; subscription for the rest', tags: ['shonen', 'simulpub', 'jump'] },
  { id: 'shonenjump', name: 'Shonen Jump', url: 'https://www.viz.com/shonenjump', kind: 'comics', price: 'mixed', regions: ['in', 'us', 'gb'], blurb: 'The official English Jump vault, thousands of chapters deep.', cost: 'Latest chapters free; low-cost membership for the vault', tags: ['shonen', 'simulpub', 'jump'] },
  { id: 'kmanga', name: 'K MANGA', url: 'https://kmanga.kodansha.com/', kind: 'comics', price: 'mixed', regions: ['in', 'us', 'gb'], blurb: 'Kodansha’s reader, home to Blue Lock and Wind Breaker.', cost: 'Free tickets daily; points for more', tags: ['shonen', 'seinen', 'simulpub'] },
  { id: 'mangaup', name: 'Manga UP!', url: 'https://global.manga-up.com/', kind: 'comics', price: 'mixed', regions: 'world', blurb: 'Square Enix manga, from Fullmetal Alchemist to Soul Eater.', cost: 'Free chapters daily; coins for more', tags: ['shonen', 'fantasy'] },
  { id: 'webtoon', name: 'WEBTOON', url: 'https://www.webtoons.com/en/', kind: 'comics', price: 'mixed', regions: 'world', blurb: 'Vertical-scroll comics made for phones, with new episodes every day.', cost: 'Free; coins for early episodes', tags: ['manhwa', 'romance', 'fantasy'] },
  { id: 'tapas', name: 'Tapas', url: 'https://tapas.io/', kind: 'comics', price: 'mixed', regions: 'world', blurb: 'Indie webcomics, manhwa and web novels.', cost: 'Many series free; ink for the rest', tags: ['manhwa', 'indie', 'novels'] },
  { id: 'manta', name: 'Manta', url: 'https://manta.net/', kind: 'comics', price: 'mixed', regions: 'world', blurb: 'Romance and fantasy manhwa.', cost: 'First episodes free; plan or gems for more', tags: ['manhwa', 'romance'] },
  { id: 'comikey', name: 'Comikey', url: 'https://comikey.com/', kind: 'comics', price: 'mixed', regions: 'world', blurb: 'Simulpubs from smaller Japanese and Korean publishers.', cost: 'Some chapters free; pay per chapter', tags: ['simulpub', 'manhwa', 'indie'] },
  { id: 'bookwalker', name: 'BOOK☆WALKER', url: 'https://global.bookwalker.jp/', kind: 'comics', price: 'paid', regions: 'world', blurb: 'Kadokawa’s store for digital manga and light novels, with frequent sales.', cost: 'Pay per volume', tags: ['light novels', 'store'] },
  { id: 'marvelunlimited', name: 'Marvel Unlimited', url: 'https://www.marvel.com/unlimited', kind: 'comics', price: 'paid', regions: 'world', blurb: 'Tens of thousands of Marvel issues, going back to 1939.', cost: 'Monthly or yearly plan', tags: ['superhero', 'marvel'] },
  { id: 'dcui', name: 'DC Universe Infinite', url: 'https://www.dcuniverseinfinite.com/', kind: 'comics', price: 'paid', regions: ['us', 'gb'], blurb: 'The DC, Vertigo and Black Label back catalogue.', cost: 'Monthly or yearly plan', tags: ['superhero', 'dc'] },
  { id: 'globalcomix', name: 'GlobalComix', url: 'https://globalcomix.com/', kind: 'comics', price: 'mixed', regions: 'world', blurb: 'Independent publishers and creators in one reader.', cost: 'Some free; plan for the full library', tags: ['indie', 'graphic novels'] },
  { id: 'libby', name: 'Libby', url: 'https://libbyapp.com/', kind: 'comics', price: 'free', regions: ['us', 'gb'], blurb: 'Borrow graphic novels, manga, ebooks and audiobooks from your local library.', cost: 'Free with a participating library card', tags: ['library', 'graphic novels', 'audiobooks'] },
  { id: 'dcm', name: 'Digital Comic Museum', url: 'https://digitalcomicmuseum.com/', kind: 'comics', price: 'free', regions: 'world', blurb: 'Golden Age comics that have passed into the public domain.', cost: 'Free; account needed to download', tags: ['public domain', 'golden age'] },

  // ── Live TV & sport ──────────────────────────────────────────────
  { id: 'fancode', name: 'FanCode', url: 'https://www.fancode.com/', kind: 'live', price: 'mixed', regions: ['in'], blurb: 'Overseas cricket, motorsport and smaller leagues, sold by match or by tour.', cost: 'Scores free; pay per match or by plan', tags: ['cricket', 'motorsport', 'football'] },
  { id: 'yupptv', name: 'YuppTV', url: 'https://www.yupptv.com/', kind: 'live', price: 'paid', regions: ['in', 'us', 'gb'], blurb: 'Live Indian channels in many languages, popular with viewers abroad.', cost: 'Packs by language', tags: ['hindi', 'telugu', 'tamil', 'channels'] },
  { id: 'distrotv', name: 'DistroTV', url: 'https://www.distro.tv/', kind: 'live', price: 'free', regions: ['in', 'us', 'gb'], blurb: 'International news, South Asian and niche channels.', cost: 'Free with ads', tags: ['channels', 'news', 'hindi'] },
  { id: 'samsungtvplus', name: 'Samsung TV Plus', url: 'https://www.samsungtvplus.com/', kind: 'live', price: 'free', regions: ['in', 'us', 'gb'], blurb: 'Free channels on Samsung TVs and Galaxy phones.', cost: 'Free with ads', tags: ['channels', 'news'] },
  { id: 'xumo', name: 'Xumo Play', url: 'https://play.xumo.com/', kind: 'live', price: 'free', regions: ['us'], blurb: 'Hundreds of live channels with nothing to sign up for.', cost: 'Free with ads', tags: ['channels', 'news'] },
  { id: 'uvotv', name: 'UVOtv', url: 'https://uvotv.com/', kind: 'live', price: 'free', regions: ['us'], blurb: 'Free channels for diaspora and multilingual households.', cost: 'Free with ads', tags: ['channels', 'world'] },
  { id: 'youtubetv', name: 'YouTube TV', url: 'https://tv.youtube.com/', kind: 'live', price: 'paid', regions: ['us'], blurb: 'A full US cable line-up with unlimited recording.', cost: 'Monthly plan', tags: ['channels', 'nfl', 'network tv'] },
  { id: 'sling', name: 'Sling', url: 'https://www.sling.com/', kind: 'live', price: 'mixed', regions: ['us'], blurb: 'Cheaper, smaller channel bundles, and the free Sling Freestream.', cost: 'Freestream is free; bundles are monthly', tags: ['channels', 'network tv'] },
  { id: 'fubo', name: 'Fubo', url: 'https://www.fubo.tv/', kind: 'live', price: 'paid', regions: ['us'], blurb: 'A US channel bundle built around sport.', cost: 'Monthly plan', tags: ['football', 'nfl', 'channels'] },
  { id: 'espn', name: 'ESPN', url: 'https://www.espn.com/watch/', kind: 'live', price: 'paid', regions: ['us'], blurb: 'Every ESPN network, plus thousands of college and league games.', cost: 'Monthly plan', tags: ['nfl', 'nba', 'college'] },
  { id: 'dazn', name: 'DAZN', url: 'https://www.dazn.com/', kind: 'live', price: 'mixed', regions: ['us', 'gb'], blurb: 'Boxing and football, and the home of FIFA+ since it moved here.', cost: 'FIFA+ and some events free; plans for the rest', tags: ['boxing', 'football', 'fifa'] },
  { id: 'olympics', name: 'Olympics.com', url: 'https://www.olympics.com/en/live/', kind: 'live', price: 'free', regions: 'world', blurb: 'Qualifiers, world championships and archive finals between Games.', cost: 'Free; some events need an account', tags: ['olympics', 'athletics'] },
  { id: 'redbull', name: 'Red Bull TV', url: 'https://www.redbull.com/int-en/discover', kind: 'live', price: 'free', regions: 'world', blurb: 'Downhill, surfing, rally and the films made about them.', cost: 'Free, no account', tags: ['extreme sports', 'motorsport', 'documentary'] },
  { id: 'nbaleaguepass', name: 'NBA League Pass', url: 'https://www.nba.com/watch/league-pass-stream', kind: 'live', price: 'paid', regions: 'world', blurb: 'NBA games live and on replay. US viewers get local blackouts.', cost: 'Monthly or season plan', tags: ['nba', 'basketball'] },
  { id: 'tennistv', name: 'Tennis TV', url: 'https://www.tennistv.com/', kind: 'live', price: 'paid', regions: 'world', blurb: 'The ATP Tour’s own stream, with every court and full replays.', cost: 'Monthly or yearly plan', tags: ['tennis', 'atp'] },
  { id: 'nasaplus', name: 'NASA+', url: 'https://plus.nasa.gov/', kind: 'live', price: 'free', regions: 'world', blurb: 'Rocket launches, spacewalks and documentaries from NASA itself.', cost: 'Free, no ads, no account', tags: ['space', 'science', 'documentary'] },
  { id: 'aljazeera', name: 'Al Jazeera', url: 'https://www.aljazeera.com/live', kind: 'live', price: 'free', regions: 'world', blurb: 'The English news channel, live around the clock.', cost: 'Free, no account', tags: ['news'] },
  { id: 'dw', name: 'DW News', url: 'https://www.dw.com/en/live-tv/channel-english', kind: 'live', price: 'free', regions: 'world', blurb: 'Germany’s international broadcaster, live in English.', cost: 'Free, no account', tags: ['news', 'documentary'] },

  // ── Apps ─────────────────────────────────────────────────────────
  { id: 'jellyfin', name: 'Jellyfin', url: 'https://jellyfin.org/', kind: 'apps', price: 'free', regions: 'world', blurb: 'Run your own streaming service for films and music you own.', cost: 'Free and open source', tags: ['media server', 'open source'] },
  { id: 'kodi', name: 'Kodi', url: 'https://kodi.tv/', kind: 'apps', price: 'free', regions: 'world', blurb: 'A living-room media centre for your local library.', cost: 'Free and open source', tags: ['media centre', 'open source'] },
  { id: 'vlc', name: 'VLC', url: 'https://www.videolan.org/vlc/', kind: 'apps', price: 'free', regions: 'world', blurb: 'Plays any video file you throw at it.', cost: 'Free and open source', tags: ['player', 'open source'] },
  { id: 'kavita', name: 'Kavita', url: 'https://www.kavitareader.com/', kind: 'apps', price: 'mixed', regions: 'world', blurb: 'A self-hosted reader for the comics, manga and books you own.', cost: 'Free and open source; optional paid add-on', tags: ['reader', 'open source', 'manga'] },
  { id: 'stremio', name: 'Stremio', url: 'https://www.stremio.com/', kind: 'apps', price: 'free', regions: 'world', blurb: 'One library view that keeps track of what you watch across services.', cost: 'Free', tags: ['media centre', 'tracking'] },
  { id: 'justwatch', name: 'JustWatch', url: 'https://www.justwatch.com/', kind: 'apps', price: 'mixed', regions: 'world', blurb: 'Search for a title and see which service in your country has it.', cost: 'Free; Pro adds filters', tags: ['search', 'tracking'] },
  { id: 'letterboxd', name: 'Letterboxd', url: 'https://letterboxd.com/', kind: 'apps', price: 'mixed', regions: 'world', blurb: 'A diary, watchlist and reviews for films.', cost: 'Free; paid tiers add stats', tags: ['tracking', 'reviews'] },
  { id: 'trakt', name: 'Trakt', url: 'https://trakt.tv/', kind: 'apps', price: 'mixed', regions: 'world', blurb: 'Logs episodes automatically from most players and apps.', cost: 'Free; VIP lifts limits', tags: ['tracking'] },
  { id: 'anilist', name: 'AniList', url: 'https://anilist.co/', kind: 'apps', price: 'free', regions: 'world', blurb: 'Track anime and manga, with charts for every season.', cost: 'Free', tags: ['tracking', 'anime', 'manga'] },
  { id: 'ublock', name: 'uBlock Origin', url: 'https://ublockorigin.com/', kind: 'apps', price: 'free', regions: 'world', blurb: 'A light, open-source content blocker for your browser.', cost: 'Free and open source', tags: ['browser', 'privacy', 'open source'] },
];

const BY_ID = new Map(CATALOG.map((s) => [s.id, s]));

/** Ids used by the first version of the site, kept so old favourites survive. */
const LEGACY_IDS: Record<string, string> = {
  amazon_prime: 'primevideo',
  amazon_prime_in: 'primevideo',
  disney_hotstar: 'jiohotstar',
  max: 'hbomax',
  apple_tv: 'appletv',
  ahavideo: 'aha',
  yupptytv_com: 'yupptv',
  star_sports: 'uvotv',
};

export function getService(id: string): Service | undefined {
  return BY_ID.get(id);
}

/** Maps old ids forward, drops unknown ones and removes duplicates. Keeps order. */
export function resolveIds(ids: readonly unknown[]): string[] {
  const out = new Set<string>();
  for (const raw of ids) {
    if (typeof raw !== 'string') continue;
    const id = LEGACY_IDS[raw] ?? raw;
    if (BY_ID.has(id)) out.add(id);
  }
  return [...out];
}
