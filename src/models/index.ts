// ✅ models/index.ts – yalnız modellər və əlaqələr
// const { DataTypes } = require("sequelize");
// const { sequelize } = require("../config/db"); // Artıq hazır sequelize obyektini alırıq
import { DataTypes, type Sequelize } from "sequelize";
import { getSequelize } from "@/@lib/api/db";

const sequelize: Sequelize = getSequelize();

/** Pragmatic typing: keep model statics loose like the former index.js exports. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const defineModel = (modelName: string, attributes: any, options?: any): any =>
  sequelize.define(modelName, attributes, options);

const Settings = defineModel(
  "settings",
  {
    LogoHeader: { type: DataTypes.STRING, allowNull: true },
    LogoFooter: { type: DataTypes.STRING, allowNull: true },
    SubscribeImage: { type: DataTypes.STRING, allowNull: true },
    SubscribeTitle: { type: DataTypes.STRING, allowNull: true },
    SubscribeSignature: { type: DataTypes.STRING, allowNull: true },
    Instagram: { type: DataTypes.STRING, allowNull: true },
    Facebook: { type: DataTypes.STRING, allowNull: true },
    Youtube: { type: DataTypes.STRING, allowNull: true },
    Tiktok: { type: DataTypes.STRING, allowNull: true },
    Telegram: { type: DataTypes.STRING, allowNull: true },
    ShowStats: { type: DataTypes.BOOLEAN, allowNull: true },
    StudentCount: { type: DataTypes.INTEGER, allowNull: true },
  },
  {
    tableName: "settings",
    name: {
      singular: "settings",
      plural: "settings",
    },
    freezeTableName: true,
    timestamps: true,
    createdAt: "CreatedDate",
    updatedAt: "LastUpdate",
    underscored: false,
  }
);

// ✅ About modeli
const About = defineModel(
  "About",
  {
    poster: { type: DataTypes.STRING },
    logo: { type: DataTypes.STRING },
    education: { type: DataTypes.TEXT },
    activity: { type: DataTypes.TEXT },
    books: { type: DataTypes.TEXT },
  },
  {
    timestamps: true,
    underscored: false,
  }
);

const Slider = defineModel(
  "sliders",
  {
    Id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
      field: "Id",
    },
    Title: { type: DataTypes.TEXT, allowNull: true, field: "Title" },
    Image: { type: DataTypes.TEXT, allowNull: false, field: "Image" },
    MobileImage: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "MobileImage",
    },
    Link: { type: DataTypes.TEXT, allowNull: true, field: "Link" },
    EmbedLink: { type: DataTypes.TEXT, allowNull: true, field: "EmbedLink" },
    isVideo: { type: DataTypes.BOOLEAN, allowNull: false, field: "isVideo" },
    isContent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      field: "isContent",
    },
    Signature: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      field: "Signature",
    },
    isDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 0,
      field: "isDeleted",
    },
  },
  {
    tableName: "sliders",
    freezeTableName: true,
    name: {
      singular: "sliders",
      plural: "sliders",
    },
    timestamps: true,
    createdAt: "CreatedDate",
    updatedAt: "LastUpdate",
    underscored: false,
  }
);

const MiniSlider = defineModel(
  "minisliders",
  {
    Id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
      field: "Id",
    },
    ImageUrl: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: "ImageUrl",
    },
    Link: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: "Link",
    },
    NonEmbedLink: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "NonEmbedLink",
    },
    ListingNumber: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "ListingNumber",
    },
    isDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: "isDeleted",
    },
  },
  {
    tableName: "minisliders",
    freezeTableName: true,
    name: {
      singular: "minisliders",
      plural: "minisliders",
    },
    timestamps: true,
    createdAt: "CreatedDate",
    updatedAt: "LastUpdate",
    underscored: false,
  }
);

/* -------------------- Category (mövcud cədvəl) -------------------- */

const Category = defineModel(
  "Category",
  {
    Id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      field: "Id",
    },
    Name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: "Name",
    },
    ParentId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "ParentId",
    },
    Type: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 1,
      field: "Type",
    },
    isHeader: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 0,
      field: "isHeader",
    },
    isDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 0,
      field: "isDeleted",
    },
    isHidden: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 0,
      field: "isHidden",
    },
  },
  {
    tableName: "categories",
    freezeTableName: true,
    name: {
      singular: "categories",
      plural: "categories",
    },
    timestamps: false,
  }
);

/* -------------------- Video (sənin verdiyin kimi) -------------------- */
const Video = defineModel(
  "Video",
  {
    Id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      field: "Id",
    },
    Title: { type: DataTypes.TEXT, allowNull: false, field: "Title" },
    Thumb_img: { type: DataTypes.TEXT, allowNull: false, field: "Thumb_img" },
    Selected_Thumb_img: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "Selected_Thumb_img",
    },
    Link: { type: DataTypes.TEXT, allowNull: false, field: "Link" },
    NonEmbedLink: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "NonEmbedLink",
    },
    Type: { type: DataTypes.INTEGER, allowNull: false, field: "Type" },
    isDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 0,
      field: "isDeleted",
    },
    SortOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: "SortOrder",
    },
    isHidden: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: "isHidden",
    },
    CreatedDate: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "CreatedDate",
    },
    LastUpdate: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "LastUpdate",
    },
  },
  {
    tableName: "videos",
    timestamps: true,
    // ↓ Bunlar sadə sətir (string) olmalıdır:
    createdAt: "CreatedDate",
    updatedAt: "LastUpdate",
    underscored: false,
  }
);

/* -------------------- VideoCategory (join table) -------------------- */
/* QEYD: səndə cədvəlin adı **videocategory**-dir, sütunlar: CategoryId, ModelId */
const VideoCategory = defineModel(
  "VideoCategory",
  {
    Id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      field: "Id",
    },
    CategoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "CategoryId",
    },
    ModelId: { type: DataTypes.INTEGER, allowNull: false, field: "ModelId" }, // = VideoId
    isDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 0,
      field: "isDeleted",
    },
    CreatedDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: "CreatedDate",
    },
    LastUpdate: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "LastUpdate",
    },
  },
  {
    tableName: "videocategory",
    timestamps: true,
    createdAt: "CreatedDate",
    updatedAt: "LastUpdate",
    underscored: false,
    freezeTableName: true,
  }
);

const SelectedVideos = defineModel(
  "SelectedVideo",
  {
    Id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    ObjectId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      references: {
        model: "videos",
        key: "Id",
      },
      onDelete: "CASCADE",
      onUpdate: "NO ACTION",
    },
    isDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    CreatedDate: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: DataTypes.NOW,
    },
    LastUpdate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: "selected_videos",
    timestamps: false, // Çünki öz tarixi sahələriniz var
  }
);
/* -------------------- Assosiasiyalar (Many-to-Many) -------------------- */
// Video <-> Category (through videocategory)
Video.belongsToMany(Category, {
  through: {
    model: VideoCategory,
    unique: true,
  },
  foreignKey: "ModelId", // videocategory.ModelId  (Video Id)
  otherKey: "CategoryId", // videocategory.CategoryId
  as: "categories",
});

Category.belongsToMany(Video, {
  through: {
    model: VideoCategory,
    unique: true,
  },
  foreignKey: "CategoryId", // videocategory.CategoryId
  otherKey: "ModelId", // videocategory.ModelId
  as: "videos",
});

SelectedVideos.belongsTo(Video, {
  foreignKey: "ObjectId",
  as: "video",
});

const Article = defineModel(
  "blogs",
  {
    Id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      field: "Id",
    },
    Title: { type: DataTypes.TEXT, allowNull: false, field: "Title" },
    ShortDescription: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: "ShortDescription",
    },
    Thumb_img: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "Thumb_img",
      defaultValue: "",
    },
    ViewCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: "ViewCount",
    },
    ReadMinute: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "ReadMinute",
    },
    Image: { type: DataTypes.TEXT, allowNull: false, field: "Image" },
    Content: { type: DataTypes.TEXT, allowNull: false, field: "Content" },
    Slug: { type: DataTypes.TEXT, allowNull: false, field: "Slug" },
    ViewDate: { type: DataTypes.DATE, allowNull: false, field: "ViewDate" },
    isDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 0,
      field: "isDeleted",
    },
    SortOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: "SortOrder",
    },
    isHidden: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: "isHidden",
    },
  },
  {
    tableName: "blogs",
    name: {
      singular: "blogs",
      plural: "blogs",
    },
    freezeTableName: true,
    timestamps: true,
    createdAt: "CreatedDate",
    updatedAt: "LastUpdate",
    underscored: false,
  }
);

const ArticleCategory = defineModel(
  "blogsCategory",
  {
    Id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    CategoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    ModelId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    isDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    CreatedDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    LastUpdate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: "blogscategory",
    name: {
      singular: "blogsCategory",
      plural: "blogsCategory",
    },
    timestamps: false, // ← Sequelize öz createdAt/updatedAt yaratmasın
  }
);

Category.belongsToMany(Article, {
  through: ArticleCategory,
  foreignKey: "CategoryId",
  otherKey: "ModelId",
  as: "articles",
});

Article.belongsToMany(Category, {
  through: ArticleCategory, // ← Typo ilə yazılmış table adı
  foreignKey: "ModelId", // ← Article ID
  otherKey: "CategoryId", // ← Category ID
  as: "categories",
});

const SelectedArticle = defineModel(
  "SelectedArticle",
  {
    Id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    ObjectId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      references: {
        model: "blogs", // `Article` modelinin cədvəl adı
        key: "Id",
      },
      onDelete: "CASCADE",
    },
    isDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    tableName: "selected_articles",
    timestamps: true,
    createdAt: "CreatedDate",
    updatedAt: "LastUpdate",
  }
);

// Assosiasiya: SelectedArticle bir Article-a aiddir
SelectedArticle.belongsTo(Article, { foreignKey: "ObjectId", as: "article" });

const Contact = defineModel(
  "Contact",
  {
    Id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    Name: { type: DataTypes.TEXT, allowNull: false },
    LastName: { type: DataTypes.TEXT, allowNull: false },
    Email: { type: DataTypes.TEXT, allowNull: false },
    Phone: { type: DataTypes.TEXT, allowNull: false },
    Message: { type: DataTypes.TEXT, allowNull: false },
    isRead: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    isOwn: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    isDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    tableName: "contacts",
    timestamps: true,
    createdAt: "CreatedDate",
    updatedAt: "LastUpdate",
    underscored: false,
  }
);

const Gallery = defineModel(
  "Gallery",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    title: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: "Title",
    },
    type: {
      type: DataTypes.STRING,
      allowNull: false,
      field: "type",
      defaultValue: "image",
    },
    thumbImg: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: "Thumb_img",
    },
    viewDate: {
      type: DataTypes.DATE,
      allowNull: false,
      field: "ViewDate",
    },
    isDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    createdDate: {
      type: DataTypes.DATE,
      field: "CreatedDate",
    },
    lastUpdate: {
      type: DataTypes.DATE,
      field: "LastUpdate",
    },
  },
  {
    tableName: "galleries",
    timestamps: false,
  }
);
const GalleryImage = defineModel(
  "GalleryImage",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    galleryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    imageUrl: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    isDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    createdDate: {
      type: DataTypes.DATE,
      field: "CreatedDate",
    },
    lastUpdate: {
      type: DataTypes.DATE,
      field: "LastUpdate",
    },
  },
  {
    tableName: "galleryimages",
    timestamps: false,
  }
);
const GalleryVideo = defineModel(
  "GalleryVideo",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    galleryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    url: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    isDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    createdDate: {
      type: DataTypes.DATE,
    },
    lastUpdate: {
      type: DataTypes.DATE,
    },
  },
  {
    tableName: "galleryvideos",
    timestamps: false,
  }
);
Gallery.hasMany(GalleryImage, {
  foreignKey: "galleryId",
  as: "images",
});
Gallery.hasMany(GalleryVideo, {
  foreignKey: "galleryId",
  as: "videos",
});

GalleryImage.belongsTo(Gallery, {
  foreignKey: "galleryId",
  as: "gallery",
});

GalleryVideo.belongsTo(Gallery, {
  foreignKey: "galleryId",
  as: "gallery",
});

const Subscription = defineModel(
  "Subscribes",
  {
    Id: {
      type: DataTypes.NUMBER,
      primaryKey: true,
      autoIncrement: true,
    },
    Email: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
    },

    isVerified: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
    },
    isDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    // Birdəfəlik verify: yalnız aktiv linkin HMAC hash-i; təsdiqdən sonra null
    VerifyTokenHash: {
      type: DataTypes.STRING,
      allowNull: true,
      field: "VerifyTokenHash",
    },
    CreatedDate: {
      type: DataTypes.DATE,
      field: "CreatedDate",
    },
    LastUpdate: {
      type: DataTypes.DATE,
      field: "LastUpdate",
    },
  },
  {
    timestamps: false,
    tableName: "subscribes",
  }
);

const ArticleNotification = defineModel(
  "ArticleNotification",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    article_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "blogs",
        key: "Id",
      },
      onDelete: "CASCADE",
    },
    notification_type: {
      type: DataTypes.STRING(50),
      defaultValue: "email",
    },
    status: {
      type: DataTypes.ENUM("pending", "sent", "failed"),
      defaultValue: "pending",
    },
    sent_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    error_message: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: "article_notifications",
    timestamps: true,
    underscored: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

ArticleNotification.belongsTo(Article, {
  foreignKey: "article_id",
  as: "article",
});

Article.hasMany(ArticleNotification, {
  foreignKey: "article_id",
  as: "notifications",
});


const ArticleSlugAlias = defineModel(
  "ArticleSlugAlias",
  {
    Id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      field: "Id",
    },
    OldSlug: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      field: "OldSlug",
    },
    ArticleId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "ArticleId",
    },
  },
  {
    tableName: "article_slug_aliases",
    freezeTableName: true,
    timestamps: false,
  }
);

ArticleSlugAlias.belongsTo(Article, {
  foreignKey: "ArticleId",
  targetKey: "Id",
  as: "article",
});

const Book = defineModel(
  "books",
  {
    Id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      field: "Id",
    },
    Title: { type: DataTypes.TEXT, allowNull: false, field: "Title" },
    Author: { type: DataTypes.STRING, allowNull: true, field: "Author" },
    Description: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "Description",
    },
    Image: { type: DataTypes.TEXT, allowNull: true, field: "Image" },
    PdfUrl: { type: DataTypes.TEXT, allowNull: true, field: "PdfUrl" },
    SpotifyUrl: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "SpotifyUrl",
    },
    Slug: { type: DataTypes.STRING, allowNull: false, field: "Slug" },
    Format: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: "Kitab",
      field: "Format",
    },
    Barcode: { type: DataTypes.STRING, allowNull: true, field: "Barcode" },
    PublishYear: {
      type: DataTypes.STRING,
      allowNull: true,
      field: "PublishYear",
    },
    Language: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: "Azərbaycanca",
      field: "Language",
    },
    Circulation: {
      type: DataTypes.STRING,
      allowNull: true,
      field: "Circulation",
    },
    Publisher: { type: DataTypes.STRING, allowNull: true, field: "Publisher" },
    PageCount: { type: DataTypes.STRING, allowNull: true, field: "PageCount" },
    CoverType: { type: DataTypes.STRING, allowNull: true, field: "CoverType" },
    Paper: { type: DataTypes.STRING, allowNull: true, field: "Paper" },
    Size: { type: DataTypes.STRING, allowNull: true, field: "Size" },
    isDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: "isDeleted",
    },
  },
  {
    tableName: "books",
    name: {
      singular: "book",
      plural: "books",
    },
    freezeTableName: true,
    timestamps: true,
    createdAt: "CreatedDate",
    updatedAt: "LastUpdate",
    underscored: false,
  }
);

const BookNotification = defineModel(
  "BookNotification",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    book_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "books",
        key: "Id",
      },
      onDelete: "CASCADE",
    },
    notification_type: {
      type: DataTypes.STRING(50),
      defaultValue: "email",
    },
    status: {
      type: DataTypes.ENUM("pending", "sent", "failed"),
      defaultValue: "pending",
    },
    sent_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    error_message: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: "book_notifications",
    timestamps: true,
    underscored: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

BookNotification.belongsTo(Book, {
  foreignKey: "book_id",
  targetKey: "Id",
  as: "book",
});

Book.hasMany(BookNotification, {
  foreignKey: "book_id",
  sourceKey: "Id",
  as: "notifications",
});

export {
  sequelize,
  Slider,
  MiniSlider,
  Settings,
  About,
  Category,
  Video,
  VideoCategory,
  SelectedVideos,
  Article,
  ArticleCategory,
  SelectedArticle, // Yeni modeli export edirik
  ArticleNotification,
  ArticleSlugAlias,
  Book,
  BookNotification,
  Gallery,
  GalleryImage,
  GalleryVideo,
  Contact,
  Subscription,
};
