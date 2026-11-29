var express = require('express');
const {
  getCategoriesAndCount,
  createMainCategory,
  updateMainCategory,
  deleteMainCategory,
  createSubCategory,
  updateSubCategory,
  deleteSubCategory,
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
router.delete('/main-category/:id', deleteMainCategory);
router.get('/get-maincategories', getAllMainCategories);

router.post('/sub-category', upload.single("imageUrl"), createSubCategory);
router.put('/sub-category/:id', upload.single("imageUrl"), updateSubCategory);
router.delete('/sub-category/:id', deleteSubCategory);
router.get('/get-subcategories/:mainCategoryId', getAllSubCategories);
router.get('/get-subcategories', getAllSubCats);


module.exports = router;