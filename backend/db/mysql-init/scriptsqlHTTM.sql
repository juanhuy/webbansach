-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: ecommerce_db
-- ------------------------------------------------------
-- Server version	8.0.43

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `attribute`
--

DROP TABLE IF EXISTS `attribute`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attribute` (
  `attr_id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(64) NOT NULL,
  `name` varchar(128) NOT NULL,
  PRIMARY KEY (`attr_id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attribute`
--

LOCK TABLES `attribute` WRITE;
/*!40000 ALTER TABLE `attribute` DISABLE KEYS */;
INSERT INTO `attribute` VALUES (1,'color','Mร u sแบฏc'),(2,'material','Chแบฅt liแปu');
/*!40000 ALTER TABLE `attribute` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attribute_value`
--

DROP TABLE IF EXISTS `attribute_value`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attribute_value` (
  `value_id` int NOT NULL AUTO_INCREMENT,
  `attr_id` int NOT NULL,
  `value` varchar(128) NOT NULL,
  PRIMARY KEY (`value_id`),
  UNIQUE KEY `attr_id` (`attr_id`,`value`),
  CONSTRAINT `attribute_value_ibfk_1` FOREIGN KEY (`attr_id`) REFERENCES `attribute` (`attr_id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attribute_value`
--

LOCK TABLES `attribute_value` WRITE;
/*!40000 ALTER TABLE `attribute_value` DISABLE KEYS */;
INSERT INTO `attribute_value` VALUES (1,1,'ฤen'),(2,1,'Trแบฏng'),(3,1,'Xanh Navy'),(4,2,'Cotton'),(5,2,'Denim'),(6,2,'Lแปฅa');
/*!40000 ALTER TABLE `attribute_value` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `brand`
--

DROP TABLE IF EXISTS `brand`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `brand` (
  `brand_id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(128) NOT NULL,
  PRIMARY KEY (`brand_id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `brand`
--

LOCK TABLES `brand` WRITE;
/*!40000 ALTER TABLE `brand` DISABLE KEYS */;
INSERT INTO `brand` VALUES (1,'Coolmate'),(2,'Routine'),(3,'YODY');
/*!40000 ALTER TABLE `brand` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cart_item`
--

DROP TABLE IF EXISTS `cart_item`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cart_item` (
  `cart_item_id` int NOT NULL AUTO_INCREMENT,
  `session_id` int NOT NULL,
  `inventory_id` int NOT NULL,
  `quantity` int NOT NULL DEFAULT '1',
  `creation_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `modified_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`cart_item_id`),
  KEY `session_id` (`session_id`),
  KEY `inventory_id` (`inventory_id`),
  CONSTRAINT `cart_item_ibfk_1` FOREIGN KEY (`session_id`) REFERENCES `cart_session` (`session_id`),
  CONSTRAINT `cart_item_ibfk_2` FOREIGN KEY (`inventory_id`) REFERENCES `product_inventory` (`inventory_id`)
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart_item`
--

LOCK TABLES `cart_item` WRITE;
/*!40000 ALTER TABLE `cart_item` DISABLE KEYS */;
INSERT INTO `cart_item` VALUES (16,7,17,3,'2025-12-31 02:23:56','2025-12-31 03:02:11'),(17,7,26,1,'2025-12-31 02:24:03','2025-12-31 02:24:03'),(20,9,17,1,'2025-12-31 02:37:54','2025-12-31 02:37:54'),(21,7,20,1,'2025-12-31 03:02:19','2025-12-31 03:02:19'),(22,7,29,1,'2025-12-31 03:11:15','2025-12-31 03:11:15'),(23,7,32,1,'2025-12-31 06:25:08','2025-12-31 06:25:08'),(24,7,6,1,'2025-12-31 06:25:13','2025-12-31 06:25:13'),(25,7,39,1,'2025-12-31 06:25:16','2025-12-31 06:25:16');
/*!40000 ALTER TABLE `cart_item` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cart_session`
--

DROP TABLE IF EXISTS `cart_session`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cart_session` (
  `session_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `creation_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `modified_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`session_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `cart_session_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart_session`
--

LOCK TABLES `cart_session` WRITE;
/*!40000 ALTER TABLE `cart_session` DISABLE KEYS */;
INSERT INTO `cart_session` VALUES (7,3,'2025-12-31 02:23:56','2025-12-31 06:25:16'),(9,4,'2025-12-31 02:37:54','2025-12-31 02:37:54');
/*!40000 ALTER TABLE `cart_session` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `category`
--

DROP TABLE IF EXISTS `category`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `category` (
  `category_id` int NOT NULL AUTO_INCREMENT,
  `display_text` varchar(255) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `parent_category_id` int DEFAULT NULL,
  PRIMARY KEY (`category_id`),
  KEY `parent_category_id` (`parent_category_id`),
  CONSTRAINT `category_ibfk_1` FOREIGN KEY (`parent_category_id`) REFERENCES `category` (`category_id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `category`
--

LOCK TABLES `category` WRITE;
/*!40000 ALTER TABLE `category` DISABLE KEYS */;
INSERT INTO `category` VALUES (1,'Thแปi trang nam','Cรกc sแบฃn phแบฉm thแปi trang dร nh cho nam',NULL),(2,'Thแปi trang nแปฏ','Cรกc sแบฃn phแบฉm thแปi trang dร nh cho nแปฏ',NULL),(3,'รo thun','รo thun cotton, unisex',1),(4,'Quแบงn jeans','Quแบงn jeans, kaki nam nแปฏ',1),(5,'Vรกy','ฤแบงm, vรกy cรดng sแป, dแบกo phแป‘',2),(6,'Thแปi trang lgbt','',NULL),(7,'Skirt','',1);
/*!40000 ALTER TABLE `category` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `influencer`
--

DROP TABLE IF EXISTS `influencer`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `influencer` (
  `influencer_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `status` varchar(20) NOT NULL,
  `status_reason` varchar(255) DEFAULT NULL,
  `tier_id` int DEFAULT NULL,
  `modified_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`influencer_id`),
  UNIQUE KEY `user_id` (`user_id`),
  KEY `tier_id` (`tier_id`),
  CONSTRAINT `influencer_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`),
  CONSTRAINT `influencer_ibfk_2` FOREIGN KEY (`tier_id`) REFERENCES `influencer_tier` (`tier_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `influencer`
--

LOCK TABLES `influencer` WRITE;
/*!40000 ALTER TABLE `influencer` DISABLE KEYS */;
/*!40000 ALTER TABLE `influencer` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `influencer_affiliate_link`
--

DROP TABLE IF EXISTS `influencer_affiliate_link`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `influencer_affiliate_link` (
  `link_id` int NOT NULL AUTO_INCREMENT,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `affliate_link` varchar(255) NOT NULL,
  `influencer_id` int NOT NULL,
  `product_id` int NOT NULL,
  PRIMARY KEY (`link_id`),
  KEY `influencer_id` (`influencer_id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `influencer_affiliate_link_ibfk_1` FOREIGN KEY (`influencer_id`) REFERENCES `influencer` (`influencer_id`),
  CONSTRAINT `influencer_affiliate_link_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `product` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `influencer_affiliate_link`
--

LOCK TABLES `influencer_affiliate_link` WRITE;
/*!40000 ALTER TABLE `influencer_affiliate_link` DISABLE KEYS */;
/*!40000 ALTER TABLE `influencer_affiliate_link` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `influencer_social_link`
--

DROP TABLE IF EXISTS `influencer_social_link`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `influencer_social_link` (
  `link_id` int NOT NULL AUTO_INCREMENT,
  `influencer_id` int NOT NULL,
  `platform` varchar(50) NOT NULL,
  `profile_link` varchar(255) NOT NULL,
  PRIMARY KEY (`link_id`),
  KEY `influencer_id` (`influencer_id`),
  CONSTRAINT `influencer_social_link_ibfk_1` FOREIGN KEY (`influencer_id`) REFERENCES `influencer` (`influencer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `influencer_social_link`
--

LOCK TABLES `influencer_social_link` WRITE;
/*!40000 ALTER TABLE `influencer_social_link` DISABLE KEYS */;
/*!40000 ALTER TABLE `influencer_social_link` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `influencer_tier`
--

DROP TABLE IF EXISTS `influencer_tier`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `influencer_tier` (
  `tier_id` int NOT NULL AUTO_INCREMENT,
  `tier_name` varchar(50) NOT NULL,
  `min_successful_purchases` int NOT NULL,
  `commission_rate` decimal(5,2) NOT NULL,
  PRIMARY KEY (`tier_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `influencer_tier`
--

LOCK TABLES `influencer_tier` WRITE;
/*!40000 ALTER TABLE `influencer_tier` DISABLE KEYS */;
/*!40000 ALTER TABLE `influencer_tier` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order`
--

DROP TABLE IF EXISTS `order`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order` (
  `order_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `total` decimal(10,2) DEFAULT '0.00',
  `shipping_address_id` int NOT NULL,
  `note` text,
  `status` enum('pending','processing','shipped','delivered','cancelled','returned') DEFAULT NULL,
  `creation_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `modified_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`order_id`),
  KEY `user_id` (`user_id`),
  KEY `shipping_address_id` (`shipping_address_id`),
  CONSTRAINT `order_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`),
  CONSTRAINT `order_ibfk_2` FOREIGN KEY (`shipping_address_id`) REFERENCES `user_address` (`address_id`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order`
--

LOCK TABLES `order` WRITE;
/*!40000 ALTER TABLE `order` DISABLE KEYS */;
INSERT INTO `order` VALUES (1,1,350000.00,1,'Test order via SQL','pending','2025-10-14 01:22:50','2025-10-14 01:22:50'),(7,3,407010.00,7,NULL,'pending','2025-10-27 19:44:06','2025-10-27 19:44:06'),(8,3,448010.00,7,NULL,'pending','2025-10-27 22:44:24','2025-10-27 22:44:24'),(9,3,129010.00,7,NULL,'delivered','2025-10-29 00:11:18','2025-10-29 22:24:54'),(10,3,765010.00,7,NULL,'pending','2025-11-04 03:27:02','2025-11-04 03:27:02'),(11,4,169010.00,8,NULL,'cancelled','2025-12-31 00:40:16','2025-12-31 02:35:43'),(12,4,648010.00,8,NULL,'pending','2025-12-31 02:35:38','2025-12-31 02:35:38'),(13,4,319010.00,8,NULL,'delivered','2025-12-31 02:35:59','2025-12-31 02:44:27');
/*!40000 ALTER TABLE `order` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_item`
--

DROP TABLE IF EXISTS `order_item`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_item` (
  `order_item_id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `inventory_id` int NOT NULL,
  `quantity` int NOT NULL DEFAULT '1',
  `link_id` int DEFAULT NULL,
  `creation_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `modified_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`order_item_id`),
  KEY `order_id` (`order_id`),
  KEY `inventory_id` (`inventory_id`),
  KEY `link_id` (`link_id`),
  CONSTRAINT `order_item_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `order` (`order_id`),
  CONSTRAINT `order_item_ibfk_2` FOREIGN KEY (`inventory_id`) REFERENCES `product_inventory` (`inventory_id`),
  CONSTRAINT `order_item_ibfk_3` FOREIGN KEY (`link_id`) REFERENCES `influencer_affiliate_link` (`link_id`)
) ENGINE=InnoDB AUTO_INCREMENT=32 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_item`
--

LOCK TABLES `order_item` WRITE;
/*!40000 ALTER TABLE `order_item` DISABLE KEYS */;
INSERT INTO `order_item` VALUES (1,1,9,2,NULL,'2025-10-14 01:22:50','2025-10-14 01:22:50'),(17,7,13,1,NULL,'2025-10-27 19:44:06','2025-10-27 19:44:06'),(18,7,10,1,NULL,'2025-10-27 19:44:06','2025-10-27 19:44:06'),(19,7,11,1,NULL,'2025-10-27 19:44:06','2025-10-27 19:44:06'),(20,8,14,1,NULL,'2025-10-27 22:44:24','2025-10-27 22:44:24'),(21,8,16,1,NULL,'2025-10-27 22:44:24','2025-10-27 22:44:24'),(22,9,11,1,NULL,'2025-10-29 00:11:18','2025-10-29 00:11:18'),(23,10,13,1,NULL,'2025-11-04 03:27:02','2025-11-04 03:27:02'),(24,10,23,1,NULL,'2025-11-04 03:27:02','2025-11-04 03:27:02'),(25,10,29,1,NULL,'2025-11-04 03:27:02','2025-11-04 03:27:02'),(26,10,11,1,NULL,'2025-11-04 03:27:02','2025-11-04 03:27:02'),(27,10,12,1,NULL,'2025-11-04 03:27:02','2025-11-04 03:27:02'),(28,11,23,1,NULL,'2025-12-31 00:40:16','2025-12-31 00:40:16'),(29,12,4,1,NULL,'2025-12-31 02:35:38','2025-12-31 02:35:38'),(30,12,17,1,NULL,'2025-12-31 02:35:38','2025-12-31 02:35:38'),(31,13,26,1,NULL,'2025-12-31 02:35:59','2025-12-31 02:35:59');
/*!40000 ALTER TABLE `order_item` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payment`
--

DROP TABLE IF EXISTS `payment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payment` (
  `payment_id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `payment_method` enum('zalopay','momo','vnpay','cod') DEFAULT NULL,
  `status` enum('pending','completed','failed') DEFAULT NULL,
  `creation_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `modified_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`payment_id`),
  KEY `order_id` (`order_id`),
  CONSTRAINT `payment_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `order` (`order_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payment`
--

LOCK TABLES `payment` WRITE;
/*!40000 ALTER TABLE `payment` DISABLE KEYS */;
INSERT INTO `payment` VALUES (1,1,350000.00,'cod','pending','2025-10-14 01:22:50','2025-10-14 01:22:50'),(2,7,407010.00,'cod','pending','2025-10-27 19:44:06','2025-10-27 19:44:06'),(3,8,448010.00,'cod','pending','2025-10-27 22:44:24','2025-10-27 22:44:24'),(4,9,129010.00,'cod','pending','2025-10-29 00:11:19','2025-10-29 00:11:19'),(5,10,765010.00,'cod','pending','2025-11-04 03:27:02','2025-11-04 03:27:02'),(6,11,169010.00,'cod','pending','2025-12-31 00:40:16','2025-12-31 00:40:16'),(7,12,648010.00,'cod','pending','2025-12-31 02:35:38','2025-12-31 02:35:38'),(8,13,319010.00,'cod','pending','2025-12-31 02:35:59','2025-12-31 02:35:59');
/*!40000 ALTER TABLE `payment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product`
--

DROP TABLE IF EXISTS `product`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product` (
  `product_id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `description` text,
  `sku` varchar(100) DEFAULT NULL,
  `small_image` varchar(255) DEFAULT NULL,
  `out_of_stock` tinyint(1) DEFAULT '0',
  `category_id` int DEFAULT NULL,
  `subCategory_id` int DEFAULT NULL,
  `reviews_count` int DEFAULT '0',
  `commission_rate` int DEFAULT NULL,
  `creation_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `modified_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `brand_id` int DEFAULT NULL,
  PRIMARY KEY (`product_id`),
  UNIQUE KEY `sku` (`sku`),
  KEY `category_id` (`category_id`),
  KEY `fk_product_subcategory` (`subCategory_id`),
  KEY `fk_product_brand` (`brand_id`),
  CONSTRAINT `fk_product_brand` FOREIGN KEY (`brand_id`) REFERENCES `brand` (`brand_id`),
  CONSTRAINT `fk_product_subcategory` FOREIGN KEY (`subCategory_id`) REFERENCES `category` (`category_id`),
  CONSTRAINT `product_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `category` (`category_id`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product`
--

LOCK TABLES `product` WRITE;
/*!40000 ALTER TABLE `product` DISABLE KEYS */;
INSERT INTO `product` VALUES (1,'รo thun cotton Coolmate','รo thun unisex 100% cotton, form rแปng thoแบฃi mรกi.','TSHIRT001','/uploads/products/product-1762201089363-39537050.webp',0,1,3,0,0,'2025-10-12 09:38:06','2025-12-31 04:01:24',1),(2,'Quแบงn jeans Routine slimfit','Quแบงn jeans Routine dรกng slimfit, co giรฃn nhแบน.','JEANS001','/uploads/products/product-1767128588352-333349881.jpg',0,1,4,0,0,'2025-10-12 09:38:06','2025-12-31 04:03:08',2),(3,'Vรกy xรฒe YODY','Vรกy xรฒe chแบฅt liแปu lแปฅa cao cแบฅp, phรน hแปฃp ฤ‘i chฦกi.','DRESS001','/uploads/products/product-1767128624818-373169130.webp',0,2,5,0,0,'2025-10-12 09:38:06','2025-12-31 04:03:44',3),(6,'รกo dร i','รกo dร i phong cรกch Viแปt Nam','SKU-TEST-001','/uploads/products/product-1767138076266-170283886.jpg',0,2,NULL,0,0,'2025-10-14 01:22:50','2025-12-31 06:41:16',NULL),(7,'รo thun nam Basic','รo thun cotton 2 chiแปu, thoรกng mรกt, form regular.','SKU-TS-NAM-001','/uploads/products/product-1761571671506-162277313.webp',0,1,3,0,5,'2025-10-23 05:32:43','2025-10-27 20:27:51',1),(8,'รo thun nแปฏ Oversize','Vแบฃi mแปm, รญt nhฤn, dรกng oversize dแป… phแป‘i.','SKU-TS-NU-002','/uploads/products/product-1761571772411-512142782.jpg',0,2,3,0,5,'2025-10-23 05:32:43','2025-10-27 20:29:32',2),(9,'Quแบงn jeans nam Slim','Jeans co giรฃn nhแบน, phom slim tรดn dรกng.','SKU-JEANS-NAM-003','/uploads/products/product-1761571864010-663763311.jpg',0,1,4,0,5,'2025-10-23 05:32:43','2025-10-27 20:31:04',2),(10,'Vรกy xoรจ nแปฏ Midi','Chแบฅt liแปu nhแบน, tรดn dรกng, phรน hแปฃp dแบกo phแป‘.','SKU-VAY-NU-004','/uploads/products/product-1761571967573-476775031.webp',0,2,5,0,5,'2025-10-23 05:32:43','2025-10-27 20:32:47',3),(11,'รo thun thแป thao Unisex','Thแบฅm hรบt nhanh, thoรกng khรญ, phรน hแปฃp tแบญp luyแปn.','SKU-TS-UNI-005','/uploads/products/product-1762201016022-64881946.webp',0,1,3,0,5,'2025-10-23 05:32:43','2025-11-04 03:16:56',1),(12,'Quแบงn jeans nแปฏ Mom-fit','Co giรฃn, thoแบฃi mรกi, phom mom-fit hiแปn ฤ‘แบกi.','SKU-JEANS-NU-006','/uploads/products/product-1767128472435-656479324.jpg',0,2,4,0,5,'2025-10-23 05:32:43','2025-12-31 04:01:12',3),(13,'รo thun Unisex Graphic','In graphic trแบป trung, vแบฃi dร y dแบทn.','SKU-TS-UNI-007','/uploads/products/product-1762201253543-942723861.jpg',0,1,3,0,5,'2025-10-23 05:32:43','2025-11-04 03:20:53',2),(14,'Vรกy cรดng sแป tay bแป“ng','Chแบฅt liแปu mแปn, tรดn dรกng, phรน hแปฃp mรดi trฦฐแปng cรดng sแป.','SKU-VAY-NU-008','/uploads/products/product-1767128525359-529112357.webp',0,2,5,0,5,'2025-10-23 05:32:43','2025-12-31 04:02:05',3),(15,'รo khoรกc giรณ thแป thao','รo khoรกc giรณ chแป‘ng nฦฐแปc nhแบน, thoรกng khรญ, phรน hแปฃp chแบกy bแป.','JACKET001','/uploads/products/product-1767137014833-292521742.jpg',0,1,3,0,5,'2025-12-31 06:22:19','2025-12-31 06:23:34',1),(16,'Quแบงn Tรขy รu Slimfit','Quแบงn tรขy chแบฅt liแปu vแบฃi chรฉo cao cแบฅp, ฤ‘แปฉng dรกng, phรน hแปฃp cรดng sแป.','TROUSER001','/uploads/products/product-1767137051451-362841804.jpg',0,1,4,0,5,'2025-12-31 06:22:19','2025-12-31 06:24:11',2),(17,'Chรขn vรกy chแปฏ A','Chรขn vรกy chแปฏ A trแบป trung, tรดn dรกng cho phรกi nแปฏ.','SKIRT001','/uploads/products/product-1767137085582-527485915.jpg',0,2,5,0,5,'2025-12-31 06:22:19','2025-12-31 06:24:45',3),(18,'รo Sฦก Mi Nam Oxford','Chแบฅt vแบฃi oxford dร y dแบทn, bแปn mร u.','SHIRT-OX-001','/uploads/products/product-1767137627864-663798018.webp',0,1,3,0,0,'2025-12-31 06:31:42','2025-12-31 06:33:47',2),(19,'รo Polo Nam Excool','Cรดng nghแป lร m mรกt, ngฤn mรนi hiแปu quแบฃ.','POLO-EX-002','/uploads/products/product-1767137666083-313459339.jpg',0,1,3,0,0,'2025-12-31 06:31:42','2025-12-31 06:34:26',1),(20,'รo Croptop Nแปฏ Thun','Chแบฅt thun tฤm co giรฃn, รดm dรกng.','CROP-THUN-003','/uploads/products/product-1767137694654-61769838.webp',0,2,3,0,0,'2025-12-31 06:31:42','2025-12-31 06:34:54',2),(21,'รo Khoรกc Hoodie Unisex','Vแบฃi nแป bรดng แบฅm รกp, form rแปng.','HOODIE-UNI-004','/uploads/products/product-1767137724512-219491292.jpg',0,1,3,0,0,'2025-12-31 06:31:42','2025-12-31 06:35:24',1),(22,'รo Len Nแปฏ Cแป• Lแป','Sแปฃi len mแปm mแปn, giแปฏ nhiแปt tแป‘t.','SWEATER-CL-005','/uploads/products/product-1767137748864-91535703.jpg',0,2,3,0,0,'2025-12-31 06:31:42','2025-12-31 06:35:48',3),(23,'Quแบงn Short Nam Kaki','ฤแป dร i vแปซa phแบฃi, thoแบฃi mรกi vแบญn ฤ‘แปng.','SHORT-KK-006','/uploads/products/product-1767137779263-711829972.jpg',0,1,4,0,0,'2025-12-31 06:31:42','2025-12-31 06:36:19',2),(24,'Quแบงn Tรขy Nam Slimfit','Chแบฅt liแปu cao cแบฅp, รญt nhฤn.','TROUSER-SF-007','/uploads/products/product-1767137804936-292513480.jpg',0,1,4,0,0,'2025-12-31 06:31:42','2025-12-31 06:36:44',2),(25,'Quแบงn Jogger Nแป Nam','Thiแบฟt kแบฟ nฤng ฤ‘แปng, phรน hแปฃp tแบญp gym.','JOGGER-NI-008','/uploads/products/product-1767137834584-342852791.jpg',0,1,4,0,0,'2025-12-31 06:31:42','2025-12-31 06:37:14',1),(26,'Quแบงn Jean Nแปฏ Skinny','Co giรฃn cแปฑc tแป‘t, tรดn dรกng chรขn.','JEAN-SK-009','/uploads/products/product-1767137866052-224453705.webp',0,2,4,0,0,'2025-12-31 06:31:42','2025-12-31 06:37:46',3),(27,'Quแบงn Culottes Nแปฏ Vแบฃi','แปng rแปng thแปi thฦฐแปฃng, che khuyแบฟt ฤ‘iแปm.','CUL-VAI-010','/uploads/products/product-1767137912152-359113837.jpg',0,2,4,0,0,'2025-12-31 06:31:42','2025-12-31 06:38:32',2),(28,'Vรกy Bodycon Dแปฑ Tiแปc','Thiแบฟt kแบฟ quyแบฟn rลฉ, chแบฅt thun cao cแบฅp.','DRESS-BD-011','/uploads/products/product-1767137962528-890440882.webp',0,2,5,0,0,'2025-12-31 06:31:42','2025-12-31 06:39:22',3),(29,'Vรกy Hoa Nhรญ Vintage','Hแปa tiแบฟt nhแบน nhร ng, chแบฅt lanh mรกt.','DRESS-FL-012','/uploads/products/product-1767137997766-49863900.jpg',0,2,5,0,0,'2025-12-31 06:31:42','2025-12-31 06:39:57',2),(31,'Vรกy Maxi ฤi Biแปn','Dรกng dร i thฦฐแปt tha, chแบฅt voan nhแบน.','DRESS-MX-014','/uploads/products/product-1767137559494-555754398.jpg',0,2,5,0,0,'2025-12-31 06:31:43','2025-12-31 06:32:39',3),(32,'Vรกy Yแบฟm Denim Nแปฏ','Trแบป trung, nฤng ฤ‘แปng cho ngร y dแบกo phแป‘.','OVERALL-DN-015','/uploads/products/product-1767137588423-476729538.jpg',0,2,5,0,0,'2025-12-31 06:31:43','2025-12-31 06:33:08',2);
/*!40000 ALTER TABLE `product` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_attribute_map`
--

DROP TABLE IF EXISTS `product_attribute_map`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_attribute_map` (
  `product_id` int NOT NULL,
  `value_id` int NOT NULL,
  PRIMARY KEY (`product_id`,`value_id`),
  KEY `value_id` (`value_id`),
  CONSTRAINT `product_attribute_map_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `product` (`product_id`) ON DELETE CASCADE,
  CONSTRAINT `product_attribute_map_ibfk_2` FOREIGN KEY (`value_id`) REFERENCES `attribute_value` (`value_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_attribute_map`
--

LOCK TABLES `product_attribute_map` WRITE;
/*!40000 ALTER TABLE `product_attribute_map` DISABLE KEYS */;
INSERT INTO `product_attribute_map` VALUES (1,4),(7,4),(13,4),(2,5);
/*!40000 ALTER TABLE `product_attribute_map` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_embedding`
--

DROP TABLE IF EXISTS `product_embedding`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_embedding` (
  `product_id` int NOT NULL,
  `model` varchar(64) NOT NULL,
  `dim` int NOT NULL,
  `vec` longblob NOT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`product_id`),
  CONSTRAINT `product_embedding_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `product` (`product_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_embedding`
--

LOCK TABLES `product_embedding` WRITE;
/*!40000 ALTER TABLE `product_embedding` DISABLE KEYS */;
INSERT INTO `product_embedding` VALUES (1,'cbf-tfidf-v1',93,_binary 'tฎi>;\฿\ฬ>;\฿\ฬ>ค๗?0ฉข>==[4\๊=>\Û๔3>AJ>tฎi>AJ>AJ>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0๖iฝ','2025-12-30 23:25:44'),(2,'cbf-tfidf-v1',93,_binary '\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0๔\ๅ=๔\ๅ=5\๊=@j>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ต\อ๓>ต\อ๓>a\Þ>D\ส>i€i>\ฦDü=f\ั3>f\ั3>#\">\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0…ค;=','2025-12-30 23:25:44'),(3,'cbf-tfidf-v1',93,_binary '\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ÿฉ=ÿฉ=\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ฉ\ศ?9\ฬ\Ý>ฅ\แข>e\ว>\โ`2>\โ`2>|!€>9\ฬ]>9\ฬ]>e\ว>e\ว>|!€>|!€>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0>','2025-12-30 23:25:44'),(6,'cbf-tfidf-v1',93,_binary '\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\๏0?\๏0?\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\ๅ\็bพ','2025-12-30 23:25:44'),(7,'cbf-tfidf-v1',93,_binary '\0\0\0\0\n\ุ\Ý>\n\ุ\Ý>E\Ý\ย>\ฮ\"0>Üง=Üง=;}>\0\0\0\0\0\0\0\0i[>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0=\n}>E\ÝB>=\n}>E\ÝB>=\n}>=\n}>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\04\่ฝ','2025-12-30 23:25:44'),(8,'cbf-tfidf-v1',93,_binary '\0\0\0\0ü>ü>\0\0\0\0\0\0\0\0๐qด=๐qด=\0\0\0\0\ไ,>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\ไ,>\0\0\0\0\0\0\0\0\์\๏>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ü>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0?yQ>>>>>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0Hูฝ','2025-12-30 23:25:44'),(9,'cbf-tfidf-v1',93,_binary '\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ฉฎ=ฉฎ=\ึ๐>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ทEท>It	?ฃY\'>\0\0\0\0\0\0\0\0:>o\ยJ>o\ยJ>ทE7>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0gฅ?\โc>ทE7>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0V<','2025-12-30 23:25:44'),(10,'cbf-tfidf-v1',93,_binary '\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ฏ\ะ=ฏ\ะ=\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\๏)>\0\0\0\0\0\0\0\0ป๙Z>ป๙\ฺ>h#>๓G>๓Ýท>ป๙Z>ป๙Z>\0\0\0\0\0\0\0\0\0\0\0\0๓\Ý7>๓\Ý7>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ป๙Z>\ยJ>\ยJ>\ยJ>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ฝ=ฎผ','2025-12-30 23:25:44'),(11,'cbf-tfidf-v1',93,_binary '\0\0\0\0?…ง>?…ง>\0\0\0\0๛G>\r\"พ=\r\"พ=ก>\0\0\0\0ขธ\\>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0?…\'>?…\'>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ขธ\\>\0\0\0\0ขธ\\>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0๕x>\ใN>\ใN>\ใN>๕x>\ใN>\ใN>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0รยฝ','2025-12-30 23:25:44'),(12,'cbf-tfidf-v1',93,_binary '\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0 “= “=\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\02ญI>2ญI>92ข>92ข>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0?q3>?q3>\0\0\0\0\0\0\0\0\0\0\0\0\ไ\Z>\๏0>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\02ญI>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\้>\้>i>i>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ฏฅ\ฮ<','2025-12-30 23:25:44'),(13,'cbf-tfidf-v1',93,_binary '\0\0\0\0ฉฒฃ>ฉฒฃ>DฏW>\0\0\0\0^หน=^หน=๚Y>2>DฏW>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\02>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0DฏW>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ผ	?\ิhr>\ิhr>ผ	>ผ	>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0yฝ','2025-12-30 23:25:44'),(14,'cbf-tfidf-v1',93,_binary '\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\ๆ|ถ=\ๆ|ถ=\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ฦ>\0\0\0\0\0\0\0\0\0\0\0\0T|ฟ>\0\0\0\0•\ู.>\Ü\ศ >T|?>T|?>\0\0\0\0\0\0\0\0\0\0\0\0\Ü\ศ >\Ü\ศ >\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0T|?>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0m\๎>mn>ป>mn>ป>ป>ป>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0w	<=','2025-12-30 23:25:44'),(15,'cbf-tfidf-v1',93,_binary '\0\0\0\0\์‘\ล>ถ>\0\0\0\0\Ý>~•=~•=h\Û\แ=\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\Ý>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ถ>ถ>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\โ->\0\0\0\0\โ->\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ฑC>\0\0\0\0\0\0\0\0\0\0\0\0ฑC>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0HZ\แ>HZ\แ>HZa>HZa>HZa>HZa>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ฏป>','2025-12-30 23:25:44'),(16,'cbf-tfidf-v1',93,_binary '\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0N‘=N‘=.๑=\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0$\'๛>mo\'>“\ใ>\Ý0P>\0\0\0\0\ฤ\๏>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0mo\'>mo\'>\0\0\0\0\Ý0P>\Ý0P>—>—>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0=9>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\Ý0P>\Ý0\ะ>\0\0\0\0\Ý0P>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0Yp>Yp>Yp>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ูจ=','2025-12-30 23:25:44'),(17,'cbf-tfidf-v1',93,_binary '\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\03ต=3ต=\0\0\0\0\ำ0>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0L–ý=\0\0\0\0\0\0\0\0\0\0\0\0\็๕>\0\0\0\0\ำ0>0>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0b#>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ช\'K>ช\'K>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ิธ\๊>ิธ\๊>ิธj>ิธj>น\เ><','2025-12-30 23:25:44');
/*!40000 ALTER TABLE `product_embedding` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_image`
--

DROP TABLE IF EXISTS `product_image`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_image` (
  `image_id` int NOT NULL AUTO_INCREMENT,
  `product_id` int NOT NULL,
  `image` varchar(255) NOT NULL,
  `alt` varchar(255) DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `creation_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `modified_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`image_id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `product_image_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `product` (`product_id`)
) ENGINE=InnoDB AUTO_INCREMENT=50 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_image`
--

LOCK TABLES `product_image` WRITE;
/*!40000 ALTER TABLE `product_image` DISABLE KEYS */;
INSERT INTO `product_image` VALUES (3,7,'/uploads/products/product-1761571671506-162277313.webp','รo thun nam Basic - Image 1',NULL,'2025-10-27 20:27:51','2025-10-27 20:27:51'),(4,7,'/uploads/products/product-1761571671507-785924167.webp','รo thun nam Basic - Image 2',NULL,'2025-10-27 20:27:51','2025-10-27 20:27:51'),(5,7,'/uploads/products/product-1761571671507-120434999.webp','รo thun nam Basic - Image 3',NULL,'2025-10-27 20:27:51','2025-10-27 20:27:51'),(6,7,'/uploads/products/product-1761571671507-582416804.webp','รo thun nam Basic - Image 4',NULL,'2025-10-27 20:27:51','2025-10-27 20:27:51'),(7,8,'/uploads/products/product-1761571772411-512142782.jpg','รo thun nแปฏ Oversize - Image 1',NULL,'2025-10-27 20:29:32','2025-10-27 20:29:32'),(8,8,'/uploads/products/product-1761571772412-16172775.jpg','รo thun nแปฏ Oversize - Image 2',NULL,'2025-10-27 20:29:32','2025-10-27 20:29:32'),(9,8,'/uploads/products/product-1761571772413-712749623.jpg','รo thun nแปฏ Oversize - Image 3',NULL,'2025-10-27 20:29:32','2025-10-27 20:29:32'),(10,8,'/uploads/products/product-1761571772417-152343462.jpg','รo thun nแปฏ Oversize - Image 4',NULL,'2025-10-27 20:29:32','2025-10-27 20:29:32'),(11,9,'/uploads/products/product-1761571864010-663763311.jpg','Quแบงn jeans nam Slim - Image 1',NULL,'2025-10-27 20:31:04','2025-10-27 20:31:04'),(12,9,'/uploads/products/product-1761571864013-232017124.jpg','Quแบงn jeans nam Slim - Image 2',NULL,'2025-10-27 20:31:04','2025-10-27 20:31:04'),(13,9,'/uploads/products/product-1761571864015-331517908.jpg','Quแบงn jeans nam Slim - Image 3',NULL,'2025-10-27 20:31:04','2025-10-27 20:31:04'),(14,9,'/uploads/products/product-1761571864019-971847247.jpg','Quแบงn jeans nam Slim - Image 4',NULL,'2025-10-27 20:31:04','2025-10-27 20:31:04'),(15,10,'/uploads/products/product-1761571967573-476775031.webp','Vรกy xoรจ nแปฏ Midi - Image 1',NULL,'2025-10-27 20:32:47','2025-10-27 20:32:47'),(16,10,'/uploads/products/product-1761571967573-768568072.webp','Vรกy xoรจ nแปฏ Midi - Image 2',NULL,'2025-10-27 20:32:47','2025-10-27 20:32:47'),(17,10,'/uploads/products/product-1761571967575-366043078.webp','Vรกy xoรจ nแปฏ Midi - Image 3',NULL,'2025-10-27 20:32:47','2025-10-27 20:32:47'),(18,10,'/uploads/products/product-1761571967576-2085638.webp','Vรกy xoรจ nแปฏ Midi - Image 4',NULL,'2025-10-27 20:32:47','2025-10-27 20:32:47'),(19,11,'/uploads/products/product-1762201016022-64881946.webp','รo thun thแป thao Unisex - Image 1',NULL,'2025-11-04 03:16:56','2025-11-04 03:16:56'),(20,1,'/uploads/products/product-1762201089363-39537050.webp','รo thun cotton Coolmate - Image 1',NULL,'2025-11-04 03:18:09','2025-11-04 03:18:09'),(21,13,'/uploads/products/product-1762201253543-942723861.jpg','รo thun Unisex Graphic - Image 1',NULL,'2025-11-04 03:20:53','2025-11-04 03:20:53'),(22,12,'/uploads/products/product-1767128472435-656479324.jpg','Quแบงn jeans nแปฏ Mom-fit - Image 1',NULL,'2025-12-31 04:01:12','2025-12-31 04:01:12'),(23,14,'/uploads/products/product-1767128525359-529112357.webp','Vรกy cรดng sแป tay bแป“ng - Image 1',NULL,'2025-12-31 04:02:05','2025-12-31 04:02:05'),(24,2,'/uploads/products/product-1767128588352-333349881.jpg','Quแบงn jeans Routine slimfit - Image 1',NULL,'2025-12-31 04:03:08','2025-12-31 04:03:08'),(25,3,'/uploads/products/product-1767128624818-373169130.webp','Vรกy xรฒe YODY - Image 1',NULL,'2025-12-31 04:03:44','2025-12-31 04:03:44'),(29,15,'/uploads/products/product-1767137014833-292521742.jpg','รo khoรกc giรณ thแป thao - Image 1',NULL,'2025-12-31 06:23:34','2025-12-31 06:23:34'),(30,16,'/uploads/products/product-1767137051451-362841804.jpg','Quแบงn Tรขy รu Slimfit - Image 1',NULL,'2025-12-31 06:24:11','2025-12-31 06:24:11'),(31,17,'/uploads/products/product-1767137085582-527485915.jpg','Chรขn vรกy chแปฏ A - Image 1',NULL,'2025-12-31 06:24:45','2025-12-31 06:24:45'),(35,31,'/uploads/products/product-1767137559494-555754398.jpg','Vรกy Maxi ฤi Biแปn - Image 1',NULL,'2025-12-31 06:32:39','2025-12-31 06:32:39'),(36,32,'/uploads/products/product-1767137588423-476729538.jpg','Vรกy Yแบฟm Denim Nแปฏ - Image 1',NULL,'2025-12-31 06:33:08','2025-12-31 06:33:08'),(37,18,'/uploads/products/product-1767137627864-663798018.webp','รo Sฦก Mi Nam Oxford - Image 1',NULL,'2025-12-31 06:33:47','2025-12-31 06:33:47'),(38,19,'/uploads/products/product-1767137666083-313459339.jpg','รo Polo Nam Excool - Image 1',NULL,'2025-12-31 06:34:26','2025-12-31 06:34:26'),(39,20,'/uploads/products/product-1767137694654-61769838.webp','รo Croptop Nแปฏ Thun - Image 1',NULL,'2025-12-31 06:34:54','2025-12-31 06:34:54'),(40,21,'/uploads/products/product-1767137724512-219491292.jpg','รo Khoรกc Hoodie Unisex - Image 1',NULL,'2025-12-31 06:35:24','2025-12-31 06:35:24'),(41,22,'/uploads/products/product-1767137748864-91535703.jpg','รo Len Nแปฏ Cแป• Lแป - Image 1',NULL,'2025-12-31 06:35:48','2025-12-31 06:35:48'),(42,23,'/uploads/products/product-1767137779263-711829972.jpg','Quแบงn Short Nam Kaki - Image 1',NULL,'2025-12-31 06:36:19','2025-12-31 06:36:19'),(43,24,'/uploads/products/product-1767137804936-292513480.jpg','Quแบงn Tรขy Nam Slimfit - Image 1',NULL,'2025-12-31 06:36:44','2025-12-31 06:36:44'),(44,25,'/uploads/products/product-1767137834584-342852791.jpg','Quแบงn Jogger Nแป Nam - Image 1',NULL,'2025-12-31 06:37:14','2025-12-31 06:37:14'),(45,26,'/uploads/products/product-1767137866052-224453705.webp','Quแบงn Jean Nแปฏ Skinny - Image 1',NULL,'2025-12-31 06:37:46','2025-12-31 06:37:46'),(46,27,'/uploads/products/product-1767137912152-359113837.jpg','Quแบงn Culottes Nแปฏ Vแบฃi - Image 1',NULL,'2025-12-31 06:38:32','2025-12-31 06:38:32'),(47,28,'/uploads/products/product-1767137962528-890440882.webp','Vรกy Bodycon Dแปฑ Tiแปc - Image 1',NULL,'2025-12-31 06:39:22','2025-12-31 06:39:22'),(48,29,'/uploads/products/product-1767137997766-49863900.jpg','Vรกy Hoa Nhรญ Vintage - Image 1',NULL,'2025-12-31 06:39:57','2025-12-31 06:39:57'),(49,6,'/uploads/products/product-1767138076266-170283886.jpg','รกo dร i - Image 1',NULL,'2025-12-31 06:41:16','2025-12-31 06:41:16');
/*!40000 ALTER TABLE `product_image` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_inventory`
--

DROP TABLE IF EXISTS `product_inventory`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_inventory` (
  `inventory_id` int NOT NULL AUTO_INCREMENT,
  `product_id` int NOT NULL,
  `size` enum('S','M','L','XL','XXL') DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `quantity` int NOT NULL DEFAULT '0',
  `creation_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `modified_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`inventory_id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `product_inventory_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `product` (`product_id`)
) ENGINE=InnoDB AUTO_INCREMENT=60 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_inventory`
--

LOCK TABLES `product_inventory` WRITE;
/*!40000 ALTER TABLE `product_inventory` DISABLE KEYS */;
INSERT INTO `product_inventory` VALUES (1,1,'M',199000.00,2,'2025-10-12 09:38:19','2025-12-31 04:01:24'),(2,1,'L',199000.00,2,'2025-10-12 09:38:19','2025-12-31 04:01:24'),(3,2,'M',349000.00,15,'2025-10-12 09:38:19','2025-12-31 04:03:08'),(4,2,'L',349000.00,9,'2025-10-12 09:38:19','2025-12-31 04:03:08'),(5,3,'M',459000.00,8,'2025-10-12 09:38:19','2025-12-31 04:03:44'),(6,3,'L',459000.00,6,'2025-10-12 09:38:19','2025-12-31 04:03:44'),(9,6,'M',175000.00,100,'2025-10-14 01:22:50','2025-12-31 06:41:16'),(10,7,'S',129000.00,49,'2025-10-23 05:32:43','2025-10-27 20:27:51'),(11,7,'M',129000.00,77,'2025-10-23 05:32:43','2025-11-04 03:27:02'),(12,7,'L',129000.00,59,'2025-10-23 05:32:43','2025-11-04 03:27:02'),(13,8,'S',149000.00,68,'2025-10-23 05:32:43','2025-11-04 03:27:02'),(14,8,'M',149000.00,89,'2025-10-23 05:32:43','2025-10-27 22:44:24'),(15,8,'L',149000.00,40,'2025-10-23 05:32:43','2025-10-27 20:29:32'),(16,9,'S',299000.00,29,'2025-10-23 05:32:43','2025-10-27 22:44:24'),(17,9,'M',299000.00,59,'2025-10-23 05:32:43','2025-12-31 02:35:38'),(18,9,'L',299000.00,40,'2025-10-23 05:32:43','2025-10-27 20:31:04'),(19,10,'S',259000.00,25,'2025-10-23 05:32:43','2025-10-27 20:32:47'),(20,10,'M',259000.00,40,'2025-10-23 05:32:43','2025-10-27 20:32:47'),(21,10,'L',259000.00,35,'2025-10-23 05:32:43','2025-10-27 20:32:47'),(22,11,'S',169000.00,40,'2025-10-23 05:32:43','2025-11-04 03:16:56'),(23,11,'M',169000.00,69,'2025-10-23 05:32:43','2025-12-31 02:35:43'),(24,11,'L',169000.00,55,'2025-10-23 05:32:43','2025-11-04 03:16:56'),(25,12,'S',319000.00,20,'2025-10-23 05:32:43','2025-12-31 04:01:12'),(26,12,'M',319000.00,44,'2025-10-23 05:32:43','2025-12-31 04:01:12'),(27,12,'L',319000.00,35,'2025-10-23 05:32:43','2025-12-31 04:01:12'),(28,13,'S',189000.00,50,'2025-10-23 05:32:43','2025-11-04 03:20:53'),(29,13,'M',189000.00,59,'2025-10-23 05:32:43','2025-11-04 03:27:02'),(30,13,'L',189000.00,40,'2025-10-23 05:32:43','2025-11-04 03:20:53'),(31,14,'S',339000.00,18,'2025-10-23 05:32:43','2025-12-31 04:02:05'),(32,14,'M',339000.00,32,'2025-10-23 05:32:43','2025-12-31 04:02:05'),(33,14,'L',339000.00,25,'2025-10-23 05:32:43','2025-12-31 04:02:05'),(34,15,'M',499000.00,50,'2025-12-31 06:22:19','2025-12-31 06:23:34'),(35,15,'L',499000.00,45,'2025-12-31 06:22:19','2025-12-31 06:23:34'),(36,16,'L',399000.00,30,'2025-12-31 06:22:19','2025-12-31 06:24:11'),(37,16,'XL',399000.00,25,'2025-12-31 06:22:19','2025-12-31 06:24:11'),(38,17,'S',299000.00,20,'2025-12-31 06:22:19','2025-12-31 06:24:45'),(39,17,'M',299000.00,20,'2025-12-31 06:22:19','2025-12-31 06:24:45'),(40,18,'M',350000.00,50,'2025-12-31 06:31:42','2025-12-31 06:33:47'),(41,18,'L',350000.00,50,'2025-12-31 06:31:42','2025-12-31 06:33:47'),(42,19,'M',250000.00,50,'2025-12-31 06:31:42','2025-12-31 06:34:26'),(43,19,'L',250000.00,50,'2025-12-31 06:31:42','2025-12-31 06:34:26'),(44,20,'S',150000.00,30,'2025-12-31 06:31:42','2025-12-31 06:34:54'),(45,20,'M',150000.00,30,'2025-12-31 06:31:42','2025-12-31 06:34:54'),(46,21,'L',450000.00,40,'2025-12-31 06:31:42','2025-12-31 06:35:24'),(47,21,'XL',450000.00,40,'2025-12-31 06:31:42','2025-12-31 06:35:24'),(48,22,'M',350000.00,50,'2025-12-31 06:31:42','2025-12-31 06:35:48'),(49,23,'M',250000.00,50,'2025-12-31 06:31:42','2025-12-31 06:36:19'),(50,23,'L',250000.00,50,'2025-12-31 06:31:42','2025-12-31 06:36:19'),(51,24,'L',450000.00,50,'2025-12-31 06:31:42','2025-12-31 06:36:44'),(52,25,'M',250000.00,50,'2025-12-31 06:31:42','2025-12-31 06:37:14'),(53,26,'S',550000.00,50,'2025-12-31 06:31:42','2025-12-31 06:37:46'),(54,27,'M',350000.00,50,'2025-12-31 06:31:42','2025-12-31 06:38:32'),(55,28,'S',550000.00,20,'2025-12-31 06:31:42','2025-12-31 06:39:22'),(56,29,'M',350000.00,30,'2025-12-31 06:31:42','2025-12-31 06:39:57'),(58,31,'M',450000.00,25,'2025-12-31 06:31:43','2025-12-31 06:32:39'),(59,32,'M',450000.00,30,'2025-12-31 06:31:43','2025-12-31 06:33:08');
/*!40000 ALTER TABLE `product_inventory` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_tag_map`
--

DROP TABLE IF EXISTS `product_tag_map`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_tag_map` (
  `product_id` int NOT NULL,
  `tag_id` int NOT NULL,
  PRIMARY KEY (`product_id`,`tag_id`),
  KEY `tag_id` (`tag_id`),
  CONSTRAINT `product_tag_map_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `product` (`product_id`) ON DELETE CASCADE,
  CONSTRAINT `product_tag_map_ibfk_2` FOREIGN KEY (`tag_id`) REFERENCES `tag` (`tag_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_tag_map`
--

LOCK TABLES `product_tag_map` WRITE;
/*!40000 ALTER TABLE `product_tag_map` DISABLE KEYS */;
INSERT INTO `product_tag_map` VALUES (1,1),(2,1),(8,1),(13,1),(17,1),(18,1),(19,1),(7,2),(11,2),(15,2),(14,3),(16,3),(19,5);
/*!40000 ALTER TABLE `product_tag_map` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_text_cache`
--

DROP TABLE IF EXISTS `product_text_cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_text_cache` (
  `product_id` int NOT NULL,
  `text_long` text,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`product_id`),
  CONSTRAINT `product_text_cache_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `product` (`product_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_text_cache`
--

LOCK TABLES `product_text_cache` WRITE;
/*!40000 ALTER TABLE `product_text_cache` DISABLE KEYS */;
INSERT INTO `product_text_cache` VALUES (1,'รo thun cotton Coolmate Coolmate Thแปi trang nam รo thun Cotton casual รo thun unisex 100% cotton, form rแปng thoแบฃi mรกi.','2025-10-26 11:20:01'),(2,'Quแบงn jeans Routine slimfit Routine Thแปi trang nam Quแบงn jeans Denim casual Quแบงn jeans Routine dรกng slimfit, co giรฃn nhแบน.','2025-10-26 11:20:01'),(3,'Vรกy xรฒe YODY YODY Thแปi trang nแปฏ Vรกy Vรกy xรฒe chแบฅt liแปu lแปฅa cao cแบฅp, phรน hแปฃp ฤ‘i chฦกi.','2025-10-26 11:20:01'),(6,'Test Tee    ','2025-10-26 11:20:01'),(7,'รo thun nam Basic Coolmate Thแปi trang nam รo thun Cotton sport รo thun cotton 2 chiแปu, thoรกng mรกt, form regular.','2025-10-26 11:20:01'),(8,'รo thun nแปฏ Oversize Routine Thแปi trang nแปฏ รo thun casual Vแบฃi mแปm, รญt nhฤn, dรกng oversize dแป… phแป‘i.','2025-10-26 11:20:01'),(9,'Quแบงn jeans nam Slim Routine Thแปi trang nam Quแบงn jeans Jeans co giรฃn nhแบน, phom slim tรดn dรกng.','2025-10-26 11:20:01'),(10,'Vรกy xoรจ nแปฏ Midi YODY Thแปi trang nแปฏ Vรกy Chแบฅt liแปu nhแบน, tรดn dรกng, phรน hแปฃp dแบกo phแป‘.','2025-10-26 11:20:01'),(11,'รo thun thแป thao Unisex Coolmate Thแปi trang nam รo thun sport Thแบฅm hรบt nhanh, thoรกng khรญ, phรน hแปฃp tแบญp luyแปn.','2025-10-26 11:20:01'),(12,'Quแบงn jeans nแปฏ Mom-fit YODY Thแปi trang nแปฏ Quแบงn jeans Co giรฃn, thoแบฃi mรกi, phom mom-fit hiแปn ฤ‘แบกi.','2025-10-26 11:20:01'),(13,'รo thun Unisex Graphic Routine Thแปi trang nam รo thun Cotton casual In graphic trแบป trung, vแบฃi dร y dแบทn.','2025-10-26 11:20:01'),(14,'Vรกy cรดng sแป tay bแป“ng YODY Thแปi trang nแปฏ Vรกy office Chแบฅt liแปu mแปn, tรดn dรกng, phรน hแปฃp mรดi trฦฐแปng cรดng sแป.','2025-10-26 11:20:01'),(15,'รo khoรกc giรณ thแป thao Coolmate Thแปi trang nam รo thun sport รo khoรกc giรณ chแป‘ng nฦฐแปc nhแบน, thoรกng khรญ.','2025-12-30 23:22:19'),(16,'Quแบงn Tรขy รu Slimfit Routine Thแปi trang nam Quแบงn jeans office Quแบงn tรขy chแบฅt liแปu vแบฃi chรฉo cao cแบฅp.','2025-12-30 23:22:19'),(17,'Chรขn vรกy chแปฏ A YODY Thแปi trang nแปฏ Vรกy casual Chรขn vรกy chแปฏ A trแบป trung, tรดn dรกng.','2025-12-30 23:22:19'),(18,'รo Sฦก Mi Nam Oxford Routine Thแปi trang nam Chแบฅt vแบฃi oxford dร y dแบทn.','2025-12-30 23:31:42');
/*!40000 ALTER TABLE `product_text_cache` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `review`
--

DROP TABLE IF EXISTS `review`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `review` (
  `review_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `product_id` int NOT NULL,
  `order_item_id` int DEFAULT NULL,
  `inventory_id` int DEFAULT NULL,
  `content` varchar(255) NOT NULL DEFAULT '',
  `status` enum('pending','approved','rejected') DEFAULT 'pending',
  `rejection_reason` varchar(255) DEFAULT NULL,
  `creation_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `modified_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `rating` tinyint unsigned NOT NULL DEFAULT '5' COMMENT 'ฤiแปm ฤ‘รกnh giรก 1โ€“5',
  PRIMARY KEY (`review_id`),
  KEY `user_id` (`user_id`),
  KEY `product_id` (`product_id`),
  KEY `idx_review_order_item_id` (`order_item_id`),
  CONSTRAINT `fk_review_order_item` FOREIGN KEY (`order_item_id`) REFERENCES `order_item` (`order_item_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `review_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`),
  CONSTRAINT `review_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `product` (`product_id`),
  CONSTRAINT `review_chk_rating` CHECK ((`rating` between 1 and 5))
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `review`
--

LOCK TABLES `review` WRITE;
/*!40000 ALTER TABLE `review` DISABLE KEYS */;
INSERT INTO `review` VALUES (1,1,3,NULL,NULL,'Sรกch rแบฅt hay, giao hร ng nhanh!','approved',NULL,'2025-10-14 02:17:35','2025-10-29 23:36:05',5),(2,3,7,22,NULL,'111','pending',NULL,'2025-10-29 23:55:23','2025-10-29 23:55:23',5);
/*!40000 ALTER TABLE `review` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `role_id` int NOT NULL AUTO_INCREMENT,
  `role_name` varchar(50) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`role_id`),
  UNIQUE KEY `uq_roles_role_name` (`role_name`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'admin','Administrator with full access'),(2,'customer','Regular customer'),(3,'influencer','Influencer/KOL with affiliate marketing capabilities');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tag`
--

DROP TABLE IF EXISTS `tag`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tag` (
  `tag_id` int NOT NULL AUTO_INCREMENT,
  `tag_name` varchar(64) NOT NULL,
  PRIMARY KEY (`tag_id`),
  UNIQUE KEY `tag_name` (`tag_name`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tag`
--

LOCK TABLES `tag` WRITE;
/*!40000 ALTER TABLE `tag` DISABLE KEYS */;
INSERT INTO `tag` VALUES (5,'best_seller'),(1,'casual'),(4,'limited_edition'),(3,'office'),(2,'sport');
/*!40000 ALTER TABLE `tag` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_address`
--

DROP TABLE IF EXISTS `user_address`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_address` (
  `address_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `recipient_name` varchar(255) NOT NULL,
  `phone_num` varchar(20) NOT NULL,
  `address` varchar(255) NOT NULL,
  `city` varchar(100) DEFAULT NULL,
  `country` varchar(100) DEFAULT NULL,
  `is_default` tinyint(1) DEFAULT '0',
  `creation_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `modified_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`address_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `user_address_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_address`
--

LOCK TABLES `user_address` WRITE;
/*!40000 ALTER TABLE `user_address` DISABLE KEYS */;
INSERT INTO `user_address` VALUES (1,1,'System Administrator','0123456789','123 Admin St','HCMC','VN',1,'2025-10-14 01:22:50','2025-10-14 01:22:50'),(7,3,'Huy Nguyแป…n','0945604717','Cแบงu vแป“ng 2','S602 vinhome grand park','Vietnam',0,'2025-10-27 19:44:06','2025-10-27 19:44:06'),(8,4,'Huy Nguyแป…n','0945604717','Cแบงu vแป“ng 2','S602 vinhome grand park','Vietnam',0,'2025-12-31 00:40:16','2025-12-31 00:40:16');
/*!40000 ALTER TABLE `user_address` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_embedding`
--

DROP TABLE IF EXISTS `user_embedding`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_embedding` (
  `user_id` int NOT NULL,
  `model` varchar(64) NOT NULL DEFAULT 'cbf-tfidf-v1',
  `dim` int NOT NULL,
  `vec` longblob NOT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  CONSTRAINT `fk_user_embedding_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_embedding`
--

LOCK TABLES `user_embedding` WRITE;
/*!40000 ALTER TABLE `user_embedding` DISABLE KEYS */;
INSERT INTO `user_embedding` VALUES (3,'cbf-tfidf-v1',93,_binary 'ัธ<ฟN>ฟN>!>|\\…=t52>t52>ÿ๓L>\ื\ๅ>ÿ\็=z\ี=ัธ<`๕๙<`๕๙<T\ื?>t>&ม(>ฃภ\ย<a<ท\฿>\หh\ษ=\หh\ษ=ุ”\ไ=.Üด>X\n>.\ห/>i>\ย\ิ=\ย\ิ=b~U=\ศ8=\ศ8=ü\ส\ฺ=ü\ส\ฺ=b~U=b~U=K\ๆ<K\ๆ<ง๔ต<y1=ง๔ต<y1=ง๔ต<ง๔ต<p<\\=\ืcพ=p<\Ü<p<\Ü<p<\Ü<p<\Ü<จdG>w\ส=\ล/>kบI=kบI=kบI=\Üp๑<{z={z={z=\Üp๑<{z={z===<<ฝ+@>๑\ฮ>๑\ฮ>ฝ+ภ=ฝ+ภ=[\ไง=[\ไ\'=\ั๚A=[\ไ\'=\ั๚A=\ั๚A=\ั๚A=\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0’\ื=’\ื=’W=’W=สฑผ','2025-12-30 23:25:44'),(4,'cbf-tfidf-v1',93,_binary 'D<zท>zท>Uรน=kฎณ=Bญ>Bญ>€w5>%>…Wช=m\r=D<0\'=0\'=Cj>J’>\๏j>$ir=\๊	=;E>f6\่=f6\่=G^ฅ=นrต<\ล3<๕ü=H+f>ปM<ปM<ด\ฯ;ลณ;ลณ;\ÛIF=\ÛIF=ด\ฯ;ด\ฯ;\0\0\0\0\0\0\0\0ญ\ฺ\ร<>”=ญ\ฺ\ร<>”=ญ\ฺ\ร<ญ\ฺ\ร<e>\์>>e>e>e>e>6\'>๐a\ศ={=\0\0\0\0\0\0\0\0\0\0\0\0\็vx=1=1=1=\็vx=1=1=l\Þ=l\Þ=l\Þÿ<l\Þÿ<\Û_3=;@<;@<\Û_ณ<\Û_ณ<	“5<	“ต;ม\ษ\ั;	“ต;ม\ษ\ั;ม\ษ\ั;ม\ษ\ั;\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\"ขณฝ','2025-12-30 23:25:44');
/*!40000 ALTER TABLE `user_embedding` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_event`
--

DROP TABLE IF EXISTS `user_event`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_event` (
  `event_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned DEFAULT NULL,
  `anon_session_id` char(36) DEFAULT NULL,
  `product_id` bigint unsigned DEFAULT NULL,
  `event_type` enum('view','detail','add_to_cart','purchase','wishlist','search_query','click_reco') NOT NULL,
  `source` varchar(100) DEFAULT NULL,
  `position` smallint DEFAULT NULL,
  `dwell_ms` int DEFAULT NULL,
  `query_text` varchar(255) DEFAULT NULL,
  `alg_version` varchar(32) DEFAULT NULL,
  `meta_json` json DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`event_id`),
  KEY `idx_user_time` (`user_id`,`created_at`),
  KEY `idx_sess_time` (`anon_session_id`,`created_at`),
  KEY `idx_prod_time` (`product_id`,`created_at`),
  KEY `idx_type_time` (`event_type`,`created_at`),
  KEY `idx_user_prod_type_time` (`user_id`,`product_id`,`event_type`,`created_at`),
  KEY `idx_source_time` (`source`,`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=368 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_event`
--

LOCK TABLES `user_event` WRITE;
/*!40000 ALTER TABLE `user_event` DISABLE KEYS */;
INSERT INTO `user_event` VALUES (1,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',11,'view','product_page',NULL,1210153,NULL,NULL,NULL,'2025-10-26 03:25:33'),(2,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-26 03:25:35'),(3,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"S\"}','2025-10-26 03:25:37'),(4,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,3990,NULL,NULL,NULL,'2025-10-26 03:25:39'),(5,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',12,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-26 03:25:39'),(6,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',12,'view','product_page',NULL,973788,NULL,NULL,NULL,'2025-10-26 03:41:53'),(7,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-26 03:41:55'),(8,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 06:45:27'),(9,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"S\"}','2025-10-27 06:45:29'),(10,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,18618,NULL,NULL,NULL,'2025-10-27 06:45:45'),(11,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 06:49:32'),(12,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-10-27 06:49:51'),(13,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,702096,NULL,NULL,NULL,'2025-10-27 07:01:14'),(14,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 07:01:14'),(15,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'view','product_page',NULL,3590,NULL,NULL,NULL,'2025-10-27 07:01:18'),(16,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 07:01:18'),(17,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',11,'view','product_page',NULL,17697,NULL,NULL,NULL,'2025-10-27 07:01:35'),(18,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',1,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 07:11:39'),(19,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',1,'view','product_page',NULL,197261,NULL,NULL,NULL,'2025-10-27 07:14:56'),(20,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 07:14:58'),(21,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,404770,NULL,NULL,NULL,'2025-10-27 07:21:43'),(22,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 07:21:43'),(23,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 07:23:00'),(24,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 07:27:40'),(25,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 07:30:16'),(26,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,7524,NULL,NULL,NULL,'2025-10-27 07:30:23'),(27,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 07:30:25'),(28,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',13,'click_reco','pd_similar',1,NULL,NULL,NULL,NULL,'2025-10-27 07:34:18'),(29,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,233724,NULL,NULL,NULL,'2025-10-27 07:34:18'),(30,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',13,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 07:34:18'),(31,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',13,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 07:35:46'),(32,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'click_reco','pd_similar',2,NULL,NULL,NULL,NULL,'2025-10-27 08:21:37'),(33,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',13,'view','product_page',NULL,2750786,NULL,NULL,NULL,'2025-10-27 08:21:37'),(34,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 08:21:37'),(35,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 08:23:15'),(36,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,4256,NULL,NULL,NULL,'2025-10-27 08:23:19'),(37,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:00:29'),(38,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',1,'click_reco','pd_similar',1,NULL,NULL,NULL,NULL,'2025-10-27 20:00:45'),(39,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,15574,NULL,NULL,NULL,'2025-10-27 20:00:45'),(40,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',1,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:00:45'),(41,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',11,'click_reco','pd_similar',3,NULL,NULL,NULL,NULL,'2025-10-27 20:00:46'),(42,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',1,'view','product_page',NULL,1603,NULL,NULL,NULL,'2025-10-27 20:00:46'),(43,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:00:46'),(44,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'click_reco','pd_similar',4,NULL,NULL,NULL,NULL,'2025-10-27 20:00:49'),(45,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',11,'view','product_page',NULL,3181,NULL,NULL,NULL,'2025-10-27 20:00:50'),(46,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:00:50'),(47,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-10-27 20:00:56'),(48,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,1872997,NULL,NULL,NULL,'2025-10-27 20:32:03'),(49,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:33:28'),(50,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',11,'view','product_page',NULL,2352,NULL,NULL,NULL,'2025-10-27 20:33:31'),(51,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:33:32'),(52,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'view','product_page',NULL,2927,NULL,NULL,NULL,'2025-10-27 20:33:34'),(53,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:33:35'),(54,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,78025,NULL,NULL,NULL,'2025-10-27 20:34:53'),(55,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:34:55'),(56,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:35:16'),(57,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'view','product_page',NULL,917476,NULL,NULL,NULL,'2025-10-27 20:50:12'),(58,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:50:14'),(59,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,186552,NULL,NULL,NULL,'2025-10-27 20:53:20'),(60,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:53:33'),(61,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,1134012,NULL,NULL,NULL,'2025-10-27 20:54:10'),(62,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,36681,NULL,NULL,NULL,'2025-10-27 20:54:10'),(63,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:54:10'),(64,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:54:10'),(65,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:54:14'),(66,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,207973,NULL,NULL,NULL,'2025-10-27 20:57:38'),(67,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,203667,NULL,NULL,NULL,'2025-10-27 20:57:38'),(68,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:57:38'),(69,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:57:38'),(70,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 21:01:48'),(71,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,279191,NULL,NULL,NULL,'2025-10-27 21:02:17'),(72,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,85470,NULL,NULL,NULL,'2025-10-27 21:03:14'),(73,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 21:03:40'),(74,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'view','product_page',NULL,6003929,NULL,NULL,NULL,'2025-10-27 22:43:44'),(75,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 22:43:46'),(76,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,7495,NULL,NULL,NULL,'2025-10-27 22:43:54'),(77,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 22:43:55'),(78,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"S\"}','2025-10-27 22:43:57'),(79,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'view','product_page',NULL,5032,NULL,NULL,NULL,'2025-10-27 22:44:00'),(80,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 22:56:18'),(81,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:01:09'),(82,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,124481,NULL,NULL,NULL,'2025-10-28 23:03:13'),(83,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',10,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:09:29'),(84,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',10,'view','product_page',NULL,8862,NULL,NULL,NULL,'2025-10-28 23:09:38'),(85,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:09:40'),(86,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,155964,NULL,NULL,NULL,'2025-10-28 23:12:16'),(87,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:12:16'),(88,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:12:23'),(89,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,5075,NULL,NULL,NULL,'2025-10-28 23:12:28'),(90,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:12:30'),(91,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,8953,NULL,NULL,NULL,'2025-10-28 23:12:39'),(92,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:12:39'),(93,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,1009,NULL,NULL,NULL,'2025-10-28 23:12:40'),(94,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:12:40'),(95,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'click_reco','pd_similar',3,NULL,NULL,NULL,NULL,'2025-10-28 23:13:06'),(96,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,25851,NULL,NULL,NULL,'2025-10-28 23:13:06'),(97,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:13:06'),(98,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'click_reco','pd_similar',4,NULL,NULL,NULL,NULL,'2025-10-28 23:13:08'),(99,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,1950,NULL,NULL,NULL,'2025-10-28 23:13:08'),(100,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:13:08'),(101,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,1317,NULL,NULL,NULL,'2025-10-28 23:13:09'),(102,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:16:28'),(103,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:22:45'),(104,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:28:08'),(105,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:31:33'),(106,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',14,'click_reco','pd_similar',8,NULL,NULL,NULL,NULL,'2025-10-28 23:31:38'),(107,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,5516,NULL,NULL,NULL,'2025-10-28 23:31:38'),(108,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',14,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:31:38'),(109,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',10,'click_reco','pd_similar',1,NULL,NULL,NULL,NULL,'2025-10-28 23:31:41'),(110,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',14,'view','product_page',NULL,2634,NULL,NULL,NULL,'2025-10-28 23:31:41'),(111,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',10,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:31:41'),(112,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',10,'view','product_page',NULL,4407,NULL,NULL,NULL,'2025-10-28 23:31:46'),(113,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:42:26'),(114,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'view','product_page',NULL,3882,NULL,NULL,NULL,'2025-10-28 23:42:30'),(115,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:42:32'),(116,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'click_reco','pd_similar',4,NULL,NULL,NULL,NULL,'2025-10-28 23:42:36'),(117,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,3653,NULL,NULL,NULL,'2025-10-28 23:42:36'),(118,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:42:36'),(119,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:49:44'),(120,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:51:50'),(121,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'click_reco','pd_similar',3,NULL,NULL,NULL,NULL,'2025-10-28 23:51:54'),(122,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,3971,NULL,NULL,NULL,'2025-10-28 23:51:54'),(123,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:51:54'),(124,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:52:05'),(125,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,1140090,NULL,NULL,NULL,'2025-10-29 00:10:54'),(126,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-29 00:10:57'),(127,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-10-29 00:10:59'),(128,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,1437,NULL,NULL,NULL,'2025-10-29 00:10:59'),(129,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-29 00:11:10'),(130,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-10-29 00:11:11'),(131,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,3225,NULL,NULL,NULL,'2025-10-29 00:11:13'),(132,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,1190009,NULL,NULL,NULL,'2025-10-29 00:11:55'),(133,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'view','product_page',NULL,5675370,NULL,NULL,NULL,'2025-10-29 00:57:21'),(134,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-29 00:57:22'),(135,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-29 14:10:33'),(136,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,68065,NULL,NULL,NULL,'2025-10-29 14:11:41'),(137,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-31 05:52:17'),(138,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',13,'click_reco','pd_similar',3,NULL,NULL,NULL,NULL,'2025-10-31 06:07:00'),(139,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,432959,NULL,NULL,NULL,'2025-10-31 06:07:00'),(140,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',13,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-31 06:07:00'),(141,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'click_reco','pd_similar',3,NULL,NULL,NULL,NULL,'2025-10-31 06:07:01'),(142,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',13,'view','product_page',NULL,1120,NULL,NULL,NULL,'2025-10-31 06:07:01'),(143,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-31 06:07:01'),(144,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',1,'click_reco','pd_similar',2,NULL,NULL,NULL,NULL,'2025-10-31 06:07:26'),(145,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,24933,NULL,NULL,NULL,'2025-10-31 06:07:26'),(146,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',1,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-31 06:07:26'),(147,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'click_reco','pd_similar',1,NULL,NULL,NULL,NULL,'2025-10-31 06:07:35'),(148,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',1,'view','product_page',NULL,9466,NULL,NULL,NULL,'2025-10-31 06:07:35'),(149,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-31 06:07:35'),(150,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',11,'click_reco','pd_similar',2,NULL,NULL,NULL,NULL,'2025-10-31 06:10:57'),(151,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,201826,NULL,NULL,NULL,'2025-10-31 06:10:57'),(152,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-31 06:10:57'),(153,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'click_reco','pd_similar',4,NULL,NULL,NULL,NULL,'2025-10-31 06:11:12'),(154,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',11,'view','product_page',NULL,15554,NULL,NULL,NULL,'2025-10-31 06:11:12'),(155,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-31 06:11:12'),(156,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,160451,NULL,NULL,NULL,'2025-10-31 06:13:53'),(157,NULL,'0c7cb344-080d-46ab-9c6c-ae2dfca562aa',8,'view','postman_test',NULL,NULL,NULL,NULL,NULL,'2025-10-31 06:16:27'),(158,3,NULL,8,'view','postman_test',NULL,NULL,NULL,NULL,NULL,'2025-10-31 06:19:29'),(159,3,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-31 06:59:35'),(160,3,NULL,11,'click_reco','pd_similar',4,NULL,NULL,NULL,NULL,'2025-10-31 06:59:57'),(161,3,NULL,8,'view','product_page',NULL,22341,NULL,NULL,NULL,'2025-10-31 06:59:57'),(162,3,NULL,11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-31 06:59:57'),(163,3,NULL,9,'click_reco','pd_similar',8,NULL,NULL,NULL,NULL,'2025-10-31 07:17:22'),(164,3,NULL,11,'view','product_page',NULL,1045055,NULL,NULL,NULL,'2025-10-31 07:17:22'),(165,3,NULL,9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-31 07:17:22'),(166,3,NULL,9,'view','product_page',NULL,1265377,NULL,NULL,NULL,'2025-10-31 07:38:27'),(167,3,NULL,11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-31 07:38:27'),(168,3,NULL,10,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-01 22:13:28'),(169,3,NULL,10,'view','product_page',NULL,2393,NULL,NULL,NULL,'2025-11-01 22:13:31'),(170,3,NULL,6,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-02 04:22:05'),(171,3,NULL,6,'view','product_page',NULL,1852,NULL,NULL,NULL,'2025-11-02 04:22:06'),(172,3,NULL,11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-02 05:02:47'),(173,3,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-02 05:02:52'),(174,3,NULL,6,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-03 20:44:28'),(175,3,NULL,7,'click_reco','pd_similar',1,NULL,NULL,NULL,NULL,'2025-11-03 20:44:31'),(176,3,NULL,6,'view','product_page',NULL,3126,NULL,NULL,NULL,'2025-11-03 20:44:31'),(177,3,NULL,7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-03 20:44:31'),(178,3,NULL,7,'view','product_page',NULL,1227,NULL,NULL,NULL,'2025-11-03 20:44:32'),(179,3,NULL,6,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-03 20:44:32'),(180,3,NULL,11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 02:24:21'),(181,3,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 02:24:33'),(182,3,NULL,10,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 02:24:36'),(183,3,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 02:26:17'),(184,3,NULL,1,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 02:26:57'),(185,3,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 02:27:04'),(186,3,NULL,10,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 02:27:08'),(187,3,NULL,9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 02:27:11'),(188,3,NULL,6,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 02:27:14'),(189,3,NULL,12,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 02:27:23'),(190,3,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 02:27:49'),(191,3,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 02:31:13'),(192,3,NULL,10,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 02:36:45'),(193,3,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 02:37:38'),(194,3,NULL,7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 02:37:52'),(195,3,NULL,7,'view','product_page',NULL,35537,NULL,NULL,NULL,'2025-11-04 02:38:27'),(196,3,NULL,7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 02:44:54'),(197,3,NULL,8,'click_reco','pd_similar',4,NULL,NULL,NULL,NULL,'2025-11-04 02:44:57'),(198,3,NULL,7,'view','product_page',NULL,2876,NULL,NULL,NULL,'2025-11-04 02:44:57'),(199,3,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 02:44:57'),(200,3,NULL,8,'view','product_page',NULL,1440,NULL,NULL,NULL,'2025-11-04 02:44:58'),(201,3,NULL,11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 02:49:38'),(202,3,NULL,7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 02:57:45'),(203,3,NULL,11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 03:01:56'),(204,3,NULL,11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 03:07:08'),(205,3,NULL,11,'view','product_page',NULL,1536,NULL,NULL,NULL,'2025-11-04 03:07:09'),(206,3,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 03:07:10'),(207,3,NULL,8,'view','product_page',NULL,1598,NULL,NULL,NULL,'2025-11-04 03:07:12'),(208,3,NULL,10,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 03:07:13'),(209,3,NULL,10,'view','product_page',NULL,1374,NULL,NULL,NULL,'2025-11-04 03:07:14'),(210,3,NULL,11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 03:15:35'),(211,3,NULL,11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 03:16:59'),(212,3,NULL,11,'view','product_page',NULL,1930,NULL,NULL,NULL,'2025-11-04 03:17:01'),(213,3,NULL,14,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 03:21:32'),(214,3,NULL,14,'view','product_page',NULL,1392,NULL,NULL,NULL,'2025-11-04 03:21:33'),(215,3,NULL,11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 03:23:18'),(216,3,NULL,1,'click_reco','pd_similar',2,NULL,NULL,NULL,NULL,'2025-11-04 03:23:20'),(217,3,NULL,11,'view','product_page',NULL,1751,NULL,NULL,NULL,'2025-11-04 03:23:20'),(218,3,NULL,1,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 03:23:20'),(219,3,NULL,11,'click_reco','pd_similar',3,NULL,NULL,NULL,NULL,'2025-11-04 03:23:28'),(220,3,NULL,1,'view','product_page',NULL,8211,NULL,NULL,NULL,'2025-11-04 03:23:28'),(221,3,NULL,11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 03:23:28'),(222,3,NULL,11,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-11-04 03:23:30'),(223,3,NULL,13,'click_reco','pd_similar',3,NULL,NULL,NULL,NULL,'2025-11-04 03:23:35'),(224,3,NULL,11,'view','product_page',NULL,7324,NULL,NULL,NULL,'2025-11-04 03:23:35'),(225,3,NULL,13,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 03:23:35'),(226,3,NULL,13,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-11-04 03:23:37'),(227,3,NULL,7,'click_reco','pd_similar',2,NULL,NULL,NULL,NULL,'2025-11-04 03:23:38'),(228,3,NULL,7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 03:23:38'),(229,3,NULL,13,'view','product_page',NULL,2945,NULL,NULL,NULL,'2025-11-04 03:23:38'),(230,3,NULL,7,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-11-04 03:23:39'),(231,3,NULL,7,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"L\"}','2025-11-04 03:23:41'),(232,3,NULL,1,'click_reco','pd_similar',1,NULL,NULL,NULL,NULL,'2025-11-04 03:23:43'),(233,3,NULL,7,'view','product_page',NULL,4533,NULL,NULL,NULL,'2025-11-04 03:23:43'),(234,3,NULL,1,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 03:23:43'),(235,3,NULL,1,'view','product_page',NULL,3831,NULL,NULL,NULL,'2025-11-04 03:23:47'),(236,3,NULL,11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 03:25:27'),(237,3,NULL,11,'view','product_page',NULL,2348,NULL,NULL,NULL,'2025-11-04 03:25:29'),(238,3,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 03:29:07'),(239,3,NULL,8,'view','product_page',NULL,1854,NULL,NULL,NULL,'2025-11-04 03:29:09'),(240,3,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 03:30:01'),(241,3,NULL,8,'view','product_page',NULL,1683,NULL,NULL,NULL,'2025-11-04 03:30:02'),(242,3,NULL,1,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-11-04 03:30:21'),(243,3,NULL,1,'view','product_page',NULL,5272,NULL,NULL,NULL,'2025-11-04 03:30:27'),(244,4,NULL,9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 00:06:20'),(245,4,NULL,9,'view','product_page',NULL,2557,NULL,NULL,NULL,'2025-12-31 00:06:23'),(246,4,NULL,9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 00:06:25'),(247,4,NULL,9,'view','product_page',NULL,2111,NULL,NULL,NULL,'2025-12-31 00:06:27'),(248,4,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 00:06:28'),(249,4,NULL,8,'view','product_page',NULL,1295,NULL,NULL,NULL,'2025-12-31 00:06:29'),(250,4,NULL,9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 00:06:30'),(251,4,NULL,9,'view','product_page',NULL,983,NULL,NULL,NULL,'2025-12-31 00:06:31'),(252,4,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 00:06:52'),(253,4,NULL,8,'view','product_page',NULL,2017,NULL,NULL,NULL,'2025-12-31 00:06:54'),(254,4,NULL,1,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 00:39:04'),(255,4,NULL,1,'view','product_page',NULL,2426,NULL,NULL,NULL,'2025-12-31 00:39:07'),(256,4,NULL,13,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 00:39:08'),(257,4,NULL,13,'view','product_page',NULL,3585,NULL,NULL,NULL,'2025-12-31 00:39:12'),(258,4,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 00:39:30'),(259,4,NULL,8,'view','product_page',NULL,1162,NULL,NULL,NULL,'2025-12-31 00:39:31'),(260,4,NULL,11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 00:39:43'),(261,4,NULL,11,'view','product_page',NULL,920,NULL,NULL,NULL,'2025-12-31 00:39:44'),(262,4,NULL,11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 00:39:58'),(263,4,NULL,11,'view','product_page',NULL,884,NULL,NULL,NULL,'2025-12-31 00:39:59'),(264,4,NULL,11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 00:40:02'),(265,4,NULL,11,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-12-31 00:40:03'),(266,4,NULL,11,'view','product_page',NULL,7071,NULL,NULL,NULL,'2025-12-31 00:40:09'),(267,4,NULL,13,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 01:33:47'),(268,4,NULL,13,'view','product_page',NULL,1203,NULL,NULL,NULL,'2025-12-31 01:33:48'),(269,4,NULL,11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 01:33:49'),(270,4,NULL,11,'view','product_page',NULL,1066,NULL,NULL,NULL,'2025-12-31 01:33:50'),(271,4,NULL,11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 01:42:07'),(272,4,NULL,11,'view','product_page',NULL,1824,NULL,NULL,NULL,'2025-12-31 01:42:09'),(273,4,NULL,2,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:09:32'),(274,4,NULL,2,'view','product_page',NULL,1117,NULL,NULL,NULL,'2025-12-31 02:09:33'),(275,4,NULL,14,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:09:35'),(276,4,NULL,14,'view','product_page',NULL,1686,NULL,NULL,NULL,'2025-12-31 02:09:36'),(277,4,NULL,3,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:10:02'),(278,4,NULL,3,'view','product_page',NULL,1449,NULL,NULL,NULL,'2025-12-31 02:10:03'),(279,4,NULL,12,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:10:29'),(280,4,NULL,12,'view','product_page',NULL,1242,NULL,NULL,NULL,'2025-12-31 02:10:30'),(281,4,NULL,2,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:10:33'),(282,4,NULL,2,'view','product_page',NULL,1082,NULL,NULL,NULL,'2025-12-31 02:10:34'),(283,4,NULL,12,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:10:36'),(284,4,NULL,12,'view','product_page',NULL,1074,NULL,NULL,NULL,'2025-12-31 02:10:37'),(285,4,NULL,2,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:10:38'),(286,4,NULL,2,'view','product_page',NULL,1464,NULL,NULL,NULL,'2025-12-31 02:10:39'),(287,4,NULL,2,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:10:41'),(288,4,NULL,2,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"L\"}','2025-12-31 02:10:44'),(289,4,NULL,2,'view','product_page',NULL,11052,NULL,NULL,NULL,'2025-12-31 02:10:52'),(290,3,NULL,9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:23:55'),(291,3,NULL,9,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-12-31 02:23:56'),(292,3,NULL,9,'view','product_page',NULL,3866,NULL,NULL,NULL,'2025-12-31 02:23:59'),(293,3,NULL,12,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:24:02'),(294,3,NULL,12,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-12-31 02:24:03'),(295,3,NULL,12,'view','product_page',NULL,16836,NULL,NULL,NULL,'2025-12-31 02:24:19'),(296,4,NULL,9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:35:28'),(297,4,NULL,9,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-12-31 02:35:29'),(298,4,NULL,9,'view','product_page',NULL,3945,NULL,NULL,NULL,'2025-12-31 02:35:32'),(299,4,NULL,12,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:35:47'),(300,4,NULL,12,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-12-31 02:35:48'),(301,4,NULL,12,'view','product_page',NULL,5134,NULL,NULL,NULL,'2025-12-31 02:35:52'),(302,4,NULL,9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:37:21'),(303,4,NULL,9,'view','product_page',NULL,7752,NULL,NULL,NULL,'2025-12-31 02:37:29'),(304,4,NULL,13,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:37:30'),(305,4,NULL,13,'view','product_page',NULL,1617,NULL,NULL,NULL,'2025-12-31 02:37:32'),(306,4,NULL,9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:37:33'),(307,4,NULL,9,'view','product_page',NULL,6598,NULL,NULL,NULL,'2025-12-31 02:37:40'),(308,4,NULL,11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:37:41'),(309,4,NULL,11,'view','product_page',NULL,3227,NULL,NULL,NULL,'2025-12-31 02:37:45'),(310,4,NULL,1,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:37:48'),(311,4,NULL,1,'view','product_page',NULL,1203,NULL,NULL,NULL,'2025-12-31 02:37:49'),(312,4,NULL,9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:37:52'),(313,4,NULL,9,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-12-31 02:37:54'),(314,4,NULL,9,'view','product_page',NULL,2786,NULL,NULL,NULL,'2025-12-31 02:37:55'),(315,4,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:38:16'),(316,4,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:39:17'),(317,4,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:39:20'),(318,4,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:39:28'),(319,4,NULL,8,'view','product_page',NULL,180665,NULL,NULL,NULL,'2025-12-31 02:42:29'),(320,4,NULL,8,'view','product_page',NULL,188428,NULL,NULL,NULL,'2025-12-31 02:42:29'),(321,4,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:42:44'),(322,4,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:42:44'),(323,4,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:43:47'),(324,4,NULL,8,'view','product_page',NULL,3418,NULL,NULL,NULL,'2025-12-31 02:43:50'),(325,4,NULL,11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:43:53'),(326,4,NULL,11,'view','product_page',NULL,2559,NULL,NULL,NULL,'2025-12-31 02:43:56'),(327,4,NULL,7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:44:02'),(328,4,NULL,7,'view','product_page',NULL,1596,NULL,NULL,NULL,'2025-12-31 02:44:04'),(329,4,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:45:23'),(330,4,NULL,8,'view','product_page',NULL,50606,NULL,NULL,NULL,'2025-12-31 02:46:14'),(331,3,NULL,13,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:47:04'),(332,3,NULL,13,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:47:07'),(333,3,NULL,13,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:47:07'),(334,3,NULL,13,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:47:08'),(335,3,NULL,13,'view','product_page',NULL,1104,NULL,NULL,NULL,'2025-12-31 02:47:09'),(336,3,NULL,13,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:50:05'),(337,3,NULL,13,'view','product_page',NULL,57078,NULL,NULL,NULL,'2025-12-31 02:51:02'),(338,3,NULL,9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 02:51:07'),(339,3,NULL,9,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-12-31 02:51:08'),(340,3,NULL,9,'view','product_page',NULL,27303,NULL,NULL,NULL,'2025-12-31 02:51:34'),(341,3,NULL,9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 03:02:10'),(342,3,NULL,9,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-12-31 03:02:11'),(343,3,NULL,9,'view','product_page',NULL,4764,NULL,NULL,NULL,'2025-12-31 03:02:15'),(344,3,NULL,2,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 03:02:16'),(345,3,NULL,10,'click_reco','pd_similar',5,NULL,NULL,NULL,NULL,'2025-12-31 03:02:18'),(346,3,NULL,2,'view','product_page',NULL,1310,NULL,NULL,NULL,'2025-12-31 03:02:18'),(347,3,NULL,10,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 03:02:18'),(348,3,NULL,10,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-12-31 03:02:19'),(349,3,NULL,10,'view','product_page',NULL,4198,NULL,NULL,NULL,'2025-12-31 03:02:22'),(350,3,NULL,9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 03:02:51'),(351,3,NULL,9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 03:06:41'),(352,3,NULL,9,'view','product_page',NULL,2804,NULL,NULL,NULL,'2025-12-31 03:06:44'),(353,3,NULL,13,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 03:11:14'),(354,3,NULL,13,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-12-31 03:11:15'),(355,3,NULL,13,'view','product_page',NULL,2771,NULL,NULL,NULL,'2025-12-31 03:11:17'),(356,4,NULL,8,'view','product_page',NULL,4514063,NULL,NULL,NULL,'2025-12-31 03:57:58'),(357,3,NULL,14,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 06:25:07'),(358,3,NULL,14,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-12-31 06:25:08'),(359,3,NULL,3,'click_reco','pd_similar',2,NULL,NULL,NULL,NULL,'2025-12-31 06:25:12'),(360,3,NULL,14,'view','product_page',NULL,4912,NULL,NULL,NULL,'2025-12-31 06:25:12'),(361,3,NULL,3,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 06:25:12'),(362,3,NULL,3,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"L\"}','2025-12-31 06:25:13'),(363,3,NULL,17,'click_reco','pd_similar',3,NULL,NULL,NULL,NULL,'2025-12-31 06:25:15'),(364,3,NULL,3,'view','product_page',NULL,3283,NULL,NULL,NULL,'2025-12-31 06:25:15'),(365,3,NULL,17,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-12-31 06:25:15'),(366,3,NULL,17,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-12-31 06:25:16'),(367,3,NULL,17,'view','product_page',NULL,23413,NULL,NULL,NULL,'2025-12-31 06:25:38');
/*!40000 ALTER TABLE `user_event` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_profile_category`
--

DROP TABLE IF EXISTS `user_profile_category`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_profile_category` (
  `user_id` int NOT NULL,
  `category_id` int NOT NULL,
  `score` decimal(10,4) NOT NULL DEFAULT '0.0000',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`,`category_id`),
  KEY `idx_score` (`score`),
  KEY `fk_upc_category` (`category_id`),
  CONSTRAINT `fk_upc_category` FOREIGN KEY (`category_id`) REFERENCES `category` (`category_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_upc_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_profile_category`
--

LOCK TABLES `user_profile_category` WRITE;
/*!40000 ALTER TABLE `user_profile_category` DISABLE KEYS */;
INSERT INTO `user_profile_category` VALUES (3,1,73.2151,'2025-12-31 06:45:00'),(3,2,56.6344,'2025-12-31 06:45:00'),(4,1,88.0000,'2025-12-31 06:45:00'),(4,2,49.0000,'2025-12-31 06:45:00');
/*!40000 ALTER TABLE `user_profile_category` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_role`
--

DROP TABLE IF EXISTS `user_role`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_role` (
  `role_id` int NOT NULL,
  `user_id` int NOT NULL,
  PRIMARY KEY (`role_id`,`user_id`),
  UNIQUE KEY `uq_user_role` (`user_id`,`role_id`),
  CONSTRAINT `user_role_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`role_id`),
  CONSTRAINT `user_role_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_role`
--

LOCK TABLES `user_role` WRITE;
/*!40000 ALTER TABLE `user_role` DISABLE KEYS */;
INSERT INTO `user_role` VALUES (1,1),(2,2),(2,3),(2,4),(2,5);
/*!40000 ALTER TABLE `user_role` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(255) NOT NULL,
  `first_name` varchar(255) DEFAULT NULL,
  `last_name` varchar(255) DEFAULT NULL,
  `phone_num` varchar(20) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `status` enum('active','suspended','banned') DEFAULT NULL,
  `status_reason` varchar(255) DEFAULT NULL,
  `creation_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `modified_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin','System','Administrator','0123456789','admin@shop.com','$2a$10$FqAmo3Oa16vGECKzzXrB9uYMPavloPw8nywvifBztbZIV8ytkgXdC','active',NULL,'2025-10-11 02:05:09','2025-10-11 05:20:37'),(2,'customer1','Nam','Nguyen','0909123456','nam.nguyen@example.com','$2a$10$Qmk1uUe2ddz2brtMZw.Wzeq1AaTRpRScnZr5ErnXH7a6dIjzJFSZu','active',NULL,'2025-10-14 00:59:48','2025-10-14 00:59:48'),(3,'huynguyen@gmail.com','Huy','Nguyแป…n','0945604717','huynguyen@gmail.com','$2a$10$GLOc3jgUoMypqojquxc5puv0/whTyeEMtX5almz7vb8vHpggiNex2','active',NULL,'2025-10-21 03:17:55','2025-10-21 03:17:55'),(4,'huyjuan2004','Huy','Nhแบญt',NULL,'huyjuan2004@gmail.com','$2a$10$OBgDUS2kFZerNzqB3nZKDeU956kB92653lTzf7iFq9orq6tH2JQdG','active',NULL,'2025-12-31 00:06:04','2025-12-31 00:06:04'),(5,'huynguyen22@gmail.com','Huy','Nguyแป…n','0945604717','huynguyen22@gmail.com','$2a$10$PhSL7ROGiXnwX5WzafF/KOlxIsH0Gm.ogQ4mNWPmPqTuNSZs5BZgG','active',NULL,'2025-12-31 06:27:05','2025-12-31 06:27:05');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `v_product_price`
--

DROP TABLE IF EXISTS `v_product_price`;
/*!50001 DROP VIEW IF EXISTS `v_product_price`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `v_product_price` AS SELECT 
 1 AS `product_id`,
 1 AS `price_avg`,
 1 AS `price_min`,
 1 AS `price_max`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `v_product_text`
--

DROP TABLE IF EXISTS `v_product_text`;
/*!50001 DROP VIEW IF EXISTS `v_product_text`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `v_product_text` AS SELECT 
 1 AS `product_id`,
 1 AS `text_long`*/;
SET character_set_client = @saved_cs_client;

--
-- Final view structure for view `v_product_price`
--

/*!50001 DROP VIEW IF EXISTS `v_product_price`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_product_price` AS select `product_inventory`.`product_id` AS `product_id`,avg(`product_inventory`.`price`) AS `price_avg`,min(`product_inventory`.`price`) AS `price_min`,max(`product_inventory`.`price`) AS `price_max` from `product_inventory` group by `product_inventory`.`product_id` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_product_text`
--

/*!50001 DROP VIEW IF EXISTS `v_product_text`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_product_text` AS select `p`.`product_id` AS `product_id`,concat_ws(' ',`p`.`name`,ifnull(`b`.`name`,''),ifnull(`pc`.`display_text`,''),ifnull(`sc`.`display_text`,''),(select group_concat(distinct `av`.`value` separator ' ') from (`product_attribute_map` `pam` join `attribute_value` `av` on((`av`.`value_id` = `pam`.`value_id`))) where (`pam`.`product_id` = `p`.`product_id`)),(select group_concat(distinct `t`.`tag_name` separator ' ') from (`product_tag_map` `ptm` join `tag` `t` on((`t`.`tag_id` = `ptm`.`tag_id`))) where (`ptm`.`product_id` = `p`.`product_id`)),ifnull(`p`.`description`,'')) AS `text_long` from (((`product` `p` left join `brand` `b` on((`b`.`brand_id` = `p`.`brand_id`))) left join `category` `pc` on((`pc`.`category_id` = `p`.`category_id`))) left join `category` `sc` on((`sc`.`category_id` = `p`.`subCategory_id`))) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-12-31  6:45:00
