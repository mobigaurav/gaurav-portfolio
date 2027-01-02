---
title: "How iStreamX was built: a native SwiftUI player for playlists you already own"
description: "Parsing real-world M3U files, signing in to Xtream providers, playing streams that demand custom headers, casting with Google Cast and AirPlay, and a free player supported by a banner ad."
date: "2026-12-30"
category: "Case study"
app: "istreamx"
order: 5
tags: ["Swift", "SwiftUI", "AVKit", "Google Cast"]
---

iStreamX is a player. It ships with no channels of its own: you paste an M3U playlist link, or sign in with the Xtream details your provider gave you, and the app turns that into a fast, searchable channel list grouped by category, which you can watch on the phone or cast to a television.

It is a fully native app — Swift and SwiftUI with AVKit — and a good example of how much of "simple" media software is really about handling messy input.

## Architecture

```text
SwiftUI views — Watch · History · Favorites · More
  ├─ M3UParser         text → [ChannelInfo]
  ├─ XtreamPlaylist    server + credentials → playlist URL
  ├─ Favorites / History managers (on-device)
  ├─ PlayerView        AVPlayer with per-channel HTTP headers
  ├─ Cast              Google Cast SDK + AirPlay route picker
  └─ Banner            Google AdMob under the tab bar
```

There is no backend. Playlists are fetched from the URL the user provides and parsed on the device. Favorites, history, and the last channel stay in on-device storage.

## A player the store can review

The first production build could have grown a public catalog of live channels. That is the wrong product for the App Store: the app would be distributing streams it does not own. iStreamX stayed a player. Nothing plays until the person pastes a playlist or signs in to a provider they already have. The legal pages say the same thing in plain language.

## M3U in the real world

The M3U "format" is a comment convention. A channel is an `#EXTINF` line with attributes, followed by a URL:

```text
#EXTINF:-1 tvg-logo="https://…/logo.png" group-title="News",Example News
#EXTVLCOPT:http-user-agent=Mozilla/5.0
https://example.com/live/stream.m3u8
```

Real playlists bend that in every direction. The parser handles:

- **Attributes in any order**, with `group-title` becoming the category and `tvg-logo` the artwork.
- **Headers in three places.** A stream may require a specific `User-Agent` or `Referer`, declared as `#EXTINF` attributes, as `#EXTVLCOPT` or `#KODIPROP` directives on following lines, or appended to the URL itself with a pipe. All three are normalized onto the channel.
- **Missing names**, which fall back to the stream's host.
- **State that must not leak.** Pending headers, logos and groups are reset after every URL, so one channel's settings never bleed into the next.

Parsing runs off the main thread, so even a playlist with thousands of entries never blocks scrolling.

## Xtream sign-in

Many providers hand out a server, username and password instead of a link. The app builds the standard playlist URL from those, adding a scheme if the user omitted it, trimming trailing slashes, and percent-encoding the credentials with `&`, `=`, `?` and `+` removed from the allowed set — a password containing `&` would otherwise silently break the query string. History masks that password on screen.

## Playback that respects headers

AVPlayer accepts custom HTTP headers through `AVURLAsset` options. When a channel declares a user agent or referrer, the player builds an asset with those headers; otherwise it uses a plain item. Without this, a large share of real-world streams simply refuse to play.

The player itself is landscape, with mute and volume, next and previous, a sleep timer, audio and subtitle tracks, picture in picture, and AirPlay. A Cast button stays on screen while the picture plays.

## Casting

Two ecosystems, one session:

- **Google Cast** for Chromecast and Google TV, sending the stream URL, title and artwork as media information to the receiver.
- **AirPlay** through the system route picker for Apple TV and AirPlay-enabled televisions.

When a cast session is active, switching channels on the phone switches the TV instead. Local network permission is requested only so the phone can find those devices.

## Free, with a banner

Favorites, history, and Chromecast used to sit behind a one-time purchase. The current build leaves that purchase code in the project and turns the gates off, so every feature is available. A Google banner sits under the tabs, and More can hide it. That keeps the player free without asking for an account.

## Legal pages live with the other apps

Privacy, terms, and support are not buried in a one-off site. They live on this portfolio, next to the other apps:

- [Privacy Policy](/apps/istreamx/privacy)
- [Terms of Use](/apps/istreamx/terms)
- [Support](/apps/istreamx/support)

The app opens those pages from More. Because the app plays whatever a user loads, the copy is explicit: iStreamX does not sell, bundle or host any channels, and you are responsible for having the right to watch the streams you add.

## Takeaways

For media apps, robustness lives in the parser and the player configuration. Treat every input format as hostile, normalize early, keep state per item, and test against the ugliest real files you can find. Keep the product a player, keep the playlists on the device, and put the legal pages where a reviewer — and a user — can actually open them.
