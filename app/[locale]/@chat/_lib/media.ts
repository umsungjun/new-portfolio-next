// GIF 를 대신한 mp4 도 mediaType 은 IMAGE 그대로라 확장자로 가른다
export const isVideoSrc = (src: string) => src.endsWith(".mp4");
