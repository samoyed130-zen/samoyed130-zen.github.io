import service from 'astro/assets/services/sharp';
import sharp from 'sharp';

export default {
  ...service,
  async transform(...args: Parameters<typeof service.transform>) {
    const [input, options] = args;
    if (options.fit === 'contain' && options.background && options.width && options.height &&
        options.format === 'jpg') {
      // Astroの標準サービスは拡大を抑止し、余白の色をresizeに渡さない。
      const data = await sharp(input)
        .autoOrient()
        .resize(options.width, options.height, { fit: 'contain', background: options.background })
        .flatten({ background: options.background })
        .jpeg()
        .toBuffer();
      return { data, format: 'jpg' };
    }
    return service.transform(...args);
  },
};
