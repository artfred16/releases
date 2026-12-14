import { Config } from '@remotion/cli/config'
// Screenshots and icons come straight from the site's image folder.
Config.setPublicDir('../assets/img')
Config.setVideoImageFormat('jpeg')
Config.setCodec('h264')
Config.setCrf(23)
