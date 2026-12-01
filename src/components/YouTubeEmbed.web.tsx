import React from 'react';
import { View } from 'react-native';
import { embedUrl } from '../lib/youtube';

export function YouTubeEmbed({ id }: { id: string }) {
  return (
    <View style={{ aspectRatio: 16 / 9, borderRadius: 14, overflow: 'hidden', backgroundColor: '#000' }}>
      {React.createElement('iframe', {
        src: embedUrl(id),
        style: { border: 0, width: '100%', height: '100%' },
        allow: 'accelerometer; encrypted-media; gyroscope; picture-in-picture',
        allowFullScreen: true,
        referrerPolicy: 'strict-origin-when-cross-origin',
        title: 'YouTube video',
      })}
    </View>
  );
}
