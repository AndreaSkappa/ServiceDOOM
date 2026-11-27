// Copies of the ServiceDOOM artwork in docs/images (the build can only publish
// images from inside src/client).
import bannerPath from './servicedoom-banner-wide.svg'
import iconPath from './servicedoom-icon.svg'

// Imported image paths are relative to the instance root; make them absolute
// so they resolve the same from any page URL.
function assetUrl(path: string): string {
    return /^(\/|[a-z]+:)/i.test(path) ? path : `/${path}`
}

export const bannerUrl = assetUrl(bannerPath)
export const iconUrl = assetUrl(iconPath)
