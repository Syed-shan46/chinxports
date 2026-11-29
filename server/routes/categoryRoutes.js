var express = require('express');
const {
  getCategoriesAndCount,
  createMainCategory,
  updateMainCategory,
  createSubCategory,
  updateSubCategory,
  getAllSubCategories,
  getAllMainCategories,
  getProductsBySubCategory,
  getAllSubCats,
  searchCategories,
} = require('../controllers/categoryController');
var router = express.Router();
const upload = require('../upload');


router.get('/', getCategoriesAndCount);
router.get("/subcategory/:subCatId", getProductsBySubCategory);

router.get('/search', searchCategories);

router.post('/main-category', upload.single("imageUrl"), createMainCategory);
router.put('/main-category/:id', upload.single("imageUrl"), updateMainCategory);
router.get('/get-maincategories', getAllMainCategories);

router.post('/sub-category', upload.single("imageUrl"), createSubCategory);
router.put('/sub-category/:id', upload.single("imageUrl"), updateSubCategory);
router.get('/get-subcategories/:mainCategoryId', getAllSubCategories);
router.get('/get-subcategories', getAllSubCats);


module.exports = router;