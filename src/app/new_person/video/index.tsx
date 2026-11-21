import { getFullImagePath } from "@/components/utils";
import { useEvent } from "expo";
import { useLocalSearchParams } from "expo-router";
import { useVideoPlayer, VideoSource, VideoView } from "expo-video";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { db } from "../../../../db/database";

export default function VideoPlayer() {
  const { videoPath } = useLocalSearchParams();
  "VideoPfad " + videoPath;
  const [videoSource, setVideoSource] = useState<VideoSource>([] as VideoSource);
  //  (videoPath);
  useEffect(() => {
    //  ("useEffect");
    function getVideoPath() {
      const request = db.getFirstSync<{ file_path: string }>("SELECT file_path FROM photos WHERE id = ?", [
        videoPath as string,
      ]);
      setVideoSource(getFullImagePath(request?.file_path));
      //  (request);
    }
    getVideoPath();
    //  (videoSource);
  }, []);
  const player = useVideoPlayer(videoPath as VideoSource, (player) => {
    player.loop = true;
    player.play();
  });

  const { isPlaying } = useEvent(player, "playingChange", { isPlaying: player.playing });
  return (
    <View style={styles.contentContainer}>
      <VideoView style={styles.video} player={player} fullscreenOptions={{ enable: true }} allowsPictureInPicture />
    </View>
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    backgroundImage: "linear-gradient(135deg, #5a3c3c 0%, #211717 100%)",
  },
  video: {
    height: "100%",
    width: "100%",
  },
  controlsContainer: {
    padding: 10,
  },
});
