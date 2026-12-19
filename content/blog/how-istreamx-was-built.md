---
title: "How iStreamX was built: a native SwiftUI player for playlists you already own"
description: "Parsing real-world M3U files, signing in to Xtream providers, playing streams that demand custom headers, casting with Google Cast and AirPlay, and a one-time purchase instead of a subscription."
date: "2026-12-19"
category: "Case study"
app: "istreamx"
order: 5
tags: ["Swift", "SwiftUI", "AVKit", "Google Cast"]
---

iStreamX is a player. It ships with no channels of its own: you paste an M3U playlist link, or sign in with the Xtream details your provider gave you, and the app turns that into a fast, searchable channel list grouped by category, which you can watch on the phone or cast to a television.

It is a fully native app — Swift and SwiftUI with AVKit — and a good example of how much of "simple" media software is really about handling messy input.

## Architecture

```text
SwiftUI views (MVVM) — Stream · History · Favorites · More
  ├─ M3UParser         text → [ChannelInfo]
  ├─ XtreamPlaylist    server + credentials → playlist URL
  ├─ Favorites / History managers (on-device)
  ├─ PlayerView        AVPlayer with per-channel HTTP headers
  ├─ Cast              Google Cast SDK + AirPlay route picker
  └─ PurchaseManager   StoreKit, one-time unlock with a 7-day trial
```

There is no backend. Playlists are fetched from the URL the user provides and parsed on the device.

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

Many providers hand out a server, username and password instead of a link. The app builds the standard playlist URL from those, adding a scheme if the user omitted it, trimming trailing slashes, and percent-encoding the credentials with `&`, `=`, `?` and `+` removed from the allowed set — a password containing `&` would otherwise silently break the query string. The password field is cleared from the form once the playlist loads.

## Playback that respects headers

AVPlayer accepts custom HTTP headers through `AVURLAsset` options. When a channel declares a user agent or referrer, the player builds an asset with those headers; otherwise it uses a plain item. Without this, a large share of real-world streams simply refuse to play.

## Casting

Two ecosystems, one button:

- **Google Cast** for Chromecast and Google TV, sending the stream URL, title and artwork as media information to the receiver.
- **AirPlay** through the system route picker for Apple TV and AirPlay-enabled televisions.

When a cast session is active, switching channels on the phone switches the TV instead.

## Monetization without a subscription

iStreamX uses a single non-consumable purchase through StoreKit, after a seven-day trial. Premium unlocks favorites and Chromecast casting and removes the banner ad — one purchase, kept on that Apple ID, with a restore button. For a utility, people strongly prefer paying once; it also means there is no server-side entitlement to maintain. The price shown is always the store's localized price.

## Legal by design

Because the app plays whatever a user loads, the product and its in-app legal center are explicit: iStreamX does not sell, bundle or host any channels, nothing plays until you add a playlist or sign in to a provider you already have, and you are responsible for having the right to watch the streams you add. History masks provider passwords on screen, and playlists never leave the device.

## Takeaways

For media apps, robustness lives in the parser and the player configuration. Treat every input format as hostile, normalize early, keep state per item, and test against the ugliest real files you can find.
