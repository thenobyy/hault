import { useEvent } from "expo";
import { Image } from "expo-image";
import { useVideoPlayer, type VideoThumbnail as ExpoVideoThumbnail } from "expo-video";
import { Play } from "lucide-react-native";
import { useEffect, useState } from "react";
import { View } from "react-native";

interface Props {
  uri: string;
}

export default function VideoThumbnail({ uri }: Props) {
  const player = useVideoPlayer(uri);
  const { status } = useEvent(player, "statusChange", { status: player.status });
  const [thumbnail, setThumbnail] = useState<ExpoVideoThumbnail | null>(null);

  useEffect(() => {
    let active = true;
    setThumbnail(null);

    if (status !== "readyToPlay") {
      return () => {
        active = false;
      };
    }

    player
      .generateThumbnailsAsync([0], { maxWidth: 400 })
      .then((thumbnails) => {
        if (active && thumbnails.length > 0) {
          setThumbnail(thumbnails[0]);
        }
      })
      .catch((error) => {
        console.warn("Thumbnail konnte nicht erstellt werden:", error);
      });

    return () => {
      active = false;
    };
  }, [player, status, uri]);

  return (
    <View style={{ flex: 1 }}>
      {thumbnail && <Image source={thumbnail} style={{ width: "100%", height: "100%" }} contentFit="cover" />}
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Play size={32} color="white" fill="white" />
      </View>
    </View>
  );
}
