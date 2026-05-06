// 图片管理服务
class ImageService {
  constructor(database) {
    this.db = database;
  }

  async addImage(imageData) {
    const image = {
      id: generateId(),
      thumbnail: imageData.thumbnail,
      fullImage: imageData.fullImage,
      source: imageData.source || {
        type: 'upload',
        indexSite: null,
        originalUrl: null
      },
      metadata: {
        title: imageData.title || '未命名',
        tags: imageData.tags || [],
        color: imageData.color || '#58a6ff',
        dimensions: imageData.dimensions || { width: 0, height: 0 }
      },
      annotation: {
        userNotes: '',
        analysis: '',
        aiAnalysis: null
      },
      collectionIds: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    await this.db.add('images', image);
    return image;
  }

  async updateImage(id, updates) {
    const image = await this.db.get('images', id);
    if (!image) throw new Error('Image not found');

    const updated = {
      ...image,
      ...updates,
      updatedAt: Date.now()
    };

    await this.db.put('images', updated);
    return updated;
  }

  async deleteImage(id) {
    await this.db.delete('images', id);
  }

  async getAllImages() {
    const images = await this.db.getAll('images');
    return images.sort((a, b) => b.createdAt - a.createdAt);
  }

  async getImagesByTag(tag) {
    return await this.db.getAllByIndex('images', 'tags', tag);
  }

  async getImagesBySource(sourceName) {
    return await this.db.getAllByIndex('images', 'source', sourceName);
  }

  async updateAnnotation(id, annotation) {
    const image = await this.db.get('images', id);
    if (!image) throw new Error('Image not found');

    image.annotation = { ...image.annotation, ...annotation };
    image.updatedAt = Date.now();

    await this.db.put('images', image);
    return image;
  }

  async addTag(id, tag) {
    const image = await this.db.get('images', id);
    if (!image) throw new Error('Image not found');

    if (!image.metadata.tags.includes(tag)) {
      image.metadata.tags.push(tag);
      image.updatedAt = Date.now();
      await this.db.put('images', image);
    }

    return image;
  }

  async removeTag(id, tag) {
    const image = await this.db.get('images', id);
    if (!image) throw new Error('Image not found');

    image.metadata.tags = image.metadata.tags.filter(t => t !== tag);
    image.updatedAt = Date.now();
    await this.db.put('images', image);

    return image;
  }
}
