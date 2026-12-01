
import { View } from 'react-native';
import { WebView } from 'react-native-webview';

// Official YouTube embed player inside a WebView. Loading it from an HTML page with a
// baseUrl gives the player a valid origin/referrer (needed by YouTube since 2025).
// Must be re-tested on a real device / dev build.
export function YouTubeEmbed({ id }: { id: string }) {
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;background:#000;height:100%}iframe{border:0;width:100%;height:100%}</style></head><body><iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></body></html>`;
  return (
    <View style={{ aspectRatio: 16 / 9, borderRadius: 14, overflow: 'hidden', backgroundColor: '#000' }}>
      <WebView source={{ html, baseUrl: 'https://repbowl.app' }} allowsInlineMediaPlayback mediaPlaybackRequiresUserAction javaScriptEnabled style={{ flex: 1 }} />
    </View>
  );
}
