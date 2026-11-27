// The UI page build publishes imported images as db_image records and turns
// the import into the image's path, relative to the instance root
// (e.g. "x_475313_svcdoom/assets/servicedoom-icon.svg"). See assetUrl().
declare module '*.svg' {
    const path: string
    export default path
}
