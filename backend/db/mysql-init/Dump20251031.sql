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
INSERT INTO `attribute` VALUES (1,'color','M√†u s·∫Øc'),(2,'material','Ch·∫•t li·ªáu');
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
INSERT INTO `attribute_value` VALUES (1,1,'ƒêen'),(2,1,'Tr·∫Øng'),(3,1,'Xanh Navy'),(4,2,'Cotton'),(5,2,'Denim'),(6,2,'L·ª•a');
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
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart_item`
--

LOCK TABLES `cart_item` WRITE;
/*!40000 ALTER TABLE `cart_item` DISABLE KEYS */;
INSERT INTO `cart_item` VALUES (9,4,13,1,'2025-10-31 05:59:44','2025-10-31 05:59:44');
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
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart_session`
--

LOCK TABLES `cart_session` WRITE;
/*!40000 ALTER TABLE `cart_session` DISABLE KEYS */;
INSERT INTO `cart_session` VALUES (4,3,'2025-10-31 05:59:44','2025-10-31 05:59:44');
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
INSERT INTO `category` VALUES (1,'Th·ªùi trang nam','C√°c s·∫£n ph·∫©m th·ªùi trang d√†nh cho nam',NULL),(2,'Th·ªùi trang n·ªØ','C√°c s·∫£n ph·∫©m th·ªùi trang d√†nh cho n·ªØ',NULL),(3,'√Åo thun','√Åo thun cotton, unisex',1),(4,'Qu·∫ßn jeans','Qu·∫ßn jeans, kaki nam n·ªØ',1),(5,'V√°y','ƒê·∫ßm, v√°y c√¥ng s·ªü, d·∫°o ph·ªë',2),(6,'Th·ªùi trang lgbt','',NULL),(7,'Skirt','',1);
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
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order`
--

LOCK TABLES `order` WRITE;
/*!40000 ALTER TABLE `order` DISABLE KEYS */;
INSERT INTO `order` VALUES (1,1,350000.00,1,'Test order via SQL','pending','2025-10-14 01:22:50','2025-10-14 01:22:50'),(7,3,407010.00,7,NULL,'pending','2025-10-27 19:44:06','2025-10-27 19:44:06'),(8,3,448010.00,7,NULL,'pending','2025-10-27 22:44:24','2025-10-27 22:44:24'),(9,3,129010.00,7,NULL,'delivered','2025-10-29 00:11:18','2025-10-29 22:24:54');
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
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_item`
--

LOCK TABLES `order_item` WRITE;
/*!40000 ALTER TABLE `order_item` DISABLE KEYS */;
INSERT INTO `order_item` VALUES (1,1,9,2,NULL,'2025-10-14 01:22:50','2025-10-14 01:22:50'),(17,7,13,1,NULL,'2025-10-27 19:44:06','2025-10-27 19:44:06'),(18,7,10,1,NULL,'2025-10-27 19:44:06','2025-10-27 19:44:06'),(19,7,11,1,NULL,'2025-10-27 19:44:06','2025-10-27 19:44:06'),(20,8,14,1,NULL,'2025-10-27 22:44:24','2025-10-27 22:44:24'),(21,8,16,1,NULL,'2025-10-27 22:44:24','2025-10-27 22:44:24'),(22,9,11,1,NULL,'2025-10-29 00:11:18','2025-10-29 00:11:18');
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
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payment`
--

LOCK TABLES `payment` WRITE;
/*!40000 ALTER TABLE `payment` DISABLE KEYS */;
INSERT INTO `payment` VALUES (1,1,350000.00,'cod','pending','2025-10-14 01:22:50','2025-10-14 01:22:50'),(2,7,407010.00,'cod','pending','2025-10-27 19:44:06','2025-10-27 19:44:06'),(3,8,448010.00,'cod','pending','2025-10-27 22:44:24','2025-10-27 22:44:24'),(4,9,129010.00,'cod','pending','2025-10-29 00:11:19','2025-10-29 00:11:19');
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
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product`
--

LOCK TABLES `product` WRITE;
/*!40000 ALTER TABLE `product` DISABLE KEYS */;
INSERT INTO `product` VALUES (1,'√Åo thun cotton Coolmate','√Åo thun unisex 100% cotton, form r·ªông tho·∫£i m√°i.','TSHIRT001','aothun1.jpg',0,1,3,0,NULL,'2025-10-12 09:38:06','2025-10-12 09:38:06',1),(2,'Qu·∫ßn jeans Routine slimfit','Qu·∫ßn jeans Routine d√°ng slimfit, co gi√£n nh·∫π.','JEANS001','jeans1.jpg',0,1,4,0,NULL,'2025-10-12 09:38:06','2025-10-12 09:38:06',2),(3,'V√°y x√≤e YODY','V√°y x√≤e ch·∫•t li·ªáu l·ª•a cao c·∫•p, ph√π h·ª£p ƒëi ch∆°i.','DRESS001','dress1.jpg',0,2,5,0,NULL,'2025-10-12 09:38:06','2025-10-12 09:38:06',3),(6,'Test Tee',NULL,'SKU-TEST-001',NULL,0,NULL,NULL,0,NULL,'2025-10-14 01:22:50','2025-10-14 01:22:50',NULL),(7,'√Åo thun nam Basic','√Åo thun cotton 2 chi·ªÅu, tho√°ng m√°t, form regular.','SKU-TS-NAM-001','/uploads/products/product-1761571671506-162277313.webp',0,1,3,0,5,'2025-10-23 05:32:43','2025-10-27 20:27:51',1),(8,'√Åo thun n·ªØ Oversize','V·∫£i m·ªÅm, √≠t nhƒÉn, d√°ng oversize d·ªÖ ph·ªëi.','SKU-TS-NU-002','/uploads/products/product-1761571772411-512142782.jpg',0,2,3,0,5,'2025-10-23 05:32:43','2025-10-27 20:29:32',2),(9,'Qu·∫ßn jeans nam Slim','Jeans co gi√£n nh·∫π, phom slim t√¥n d√°ng.','SKU-JEANS-NAM-003','/uploads/products/product-1761571864010-663763311.jpg',0,1,4,0,5,'2025-10-23 05:32:43','2025-10-27 20:31:04',2),(10,'V√°y xo√® n·ªØ Midi','Ch·∫•t li·ªáu nh·∫π, t√¥n d√°ng, ph√π h·ª£p d·∫°o ph·ªë.','SKU-VAY-NU-004','/uploads/products/product-1761571967573-476775031.webp',0,2,5,0,5,'2025-10-23 05:32:43','2025-10-27 20:32:47',3),(11,'√Åo thun th·ªÉ thao Unisex','Th·∫•m h√∫t nhanh, tho√°ng kh√≠, ph√π h·ª£p t·∫≠p luy·ªán.','SKU-TS-UNI-005',NULL,0,1,3,0,5,'2025-10-23 05:32:43','2025-10-23 05:32:43',1),(12,'Qu·∫ßn jeans n·ªØ Mom-fit','Co gi√£n, tho·∫£i m√°i, phom mom-fit hi·ªán ƒë·∫°i.','SKU-JEANS-NU-006',NULL,0,2,4,0,5,'2025-10-23 05:32:43','2025-10-23 05:32:43',3),(13,'√Åo thun Unisex Graphic','In graphic tr·∫ª trung, v·∫£i d√†y d·∫∑n.','SKU-TS-UNI-007',NULL,0,1,3,0,5,'2025-10-23 05:32:43','2025-10-23 05:32:43',2),(14,'V√°y c√¥ng s·ªü tay b·ªìng','Ch·∫•t li·ªáu m·ªãn, t√¥n d√°ng, ph√π h·ª£p m√¥i tr∆∞·ªùng c√¥ng s·ªü.','SKU-VAY-NU-008',NULL,0,2,5,0,5,'2025-10-23 05:32:43','2025-10-23 05:32:43',3);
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
INSERT INTO `product_embedding` VALUES (1,'cbf-tfidf-v1',80,_binary ',Ef>E{\—>E{\—>\œ\“?≠>\◊ˆ§=\◊ˆ§=\·˝=O±\Z>->õ\”D>,Ef>õ\”D>õ\”D>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0Ä\Ì7Ω','2025-10-30 22:50:20'),(2,'cbf-tfidf-v1',80,_binary '\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0á\‡ö=á\‡ö=ÚZ\Ó=\…;>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0*\≈Û>*\≈Û>Æ\Ÿ\Ÿ>ì0\ÿ>ì0X>e>qÉ\">qÉ\">qÉ\">\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ú<ö=','2025-10-30 22:50:20'),(3,'cbf-tfidf-v1',80,_binary '\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0é§¨=é§¨=\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\ \›?ˇ¸\Õ>°\‰°>£\'>∏\'5>∏\'5>˝p>˝p>˝p>°\‰!>°\‰!>˝p>˝p>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0zK8>','2025-10-30 22:50:20'),(6,'cbf-tfidf-v1',80,_binary '\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0r\\1?r\\1?\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\”Læ','2025-10-30 22:50:20'),(7,'cbf-tfidf-v1',80,_binary '\0\0\0\0£\‘\ﬂ>£\‘\ﬂ>qÙ∏>qÙ8>ìC∞=ìC∞=É¢á>\0\0\0\0\0\0\0\0OR>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0v>OR>v>OR>v>v>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0-	\‚Ω','2025-10-30 22:50:20'),(8,'cbf-tfidf-v1',80,_binary '\0\0\0\0ôR°>ôR°>\0\0\0\0\0\0\0\0<èæ=<èæ=\0\0\0\0∑±2>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0∑±2>\0\0\0\0\0\0\0\0ôR!>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ôR°>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\ƒˇ?î]c>\ƒˇÑ>\ƒˇÑ>\ƒˇÑ>\ƒˇÑ>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0õ\ÊÃΩ','2025-10-30 22:50:20'),(9,'cbf-tfidf-v1',80,_binary '\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0óΩ≥=óΩ≥=`Oä>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0Xöº>\¬s\r?Üå(>\0\0\0\0\0\0\0\0\‰)>Xö<>Xö<>Xö<>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0p\Â˙>¸tV>Xö<>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\«\‹+=','2025-10-30 22:50:20'),(10,'cbf-tfidf-v1',80,_binary '\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0*t\÷=*t\÷=\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ç5>\0\0\0\0\0\0\0\0a>\·>˙\ﬂ>\∆I>çµ>a>a>\0\0\0\0\0\0\0\0\0\0\0\0\∆I>\∆I>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0a>≠ï>≠ï>≠ï>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0Ç\€;','2025-10-30 22:50:20'),(11,'cbf-tfidf-v1',80,_binary '\0\0\0\0m•>m•>\0\0\0\0á\nM>	h\√=	h\√=h]>\0\0\0\0á\nM>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0B=7>B=7>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\n&i>\0\0\0\0\n&i>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\≈aà>\≈aà>\≈aà>\≈aà>\≈aà>\≈aà>\≈aà>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\00§©Ω','2025-10-30 22:50:20'),(12,'cbf-tfidf-v1',80,_binary '\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0≥£=≥£=\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0[QC>[QC>d≈´>d≈´>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0d\≈+>d\≈+>\0\0\0\0\0\0\0\0\0\0\0\0æÅ>uïä>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0[QC>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0KÅ\‰>KÅ\‰>KÅd>KÅd>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0CU`=','2025-10-30 22:50:20'),(13,'cbf-tfidf-v1',80,_binary '\0\0\0\0}§>}§>ÆeK>\0\0\0\0ˆ\÷¡=ˆ\÷¡=\»(>(\≈5>ÆeK>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0(\≈5>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0ÄGg>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\ÿI?\ÿIá>\ÿIá>\ÿIá>\ÿIá>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0v\"ÄΩ','2025-10-30 22:50:20'),(14,'cbf-tfidf-v1',80,_binary '\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0 µ= µ=\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0˝U>\0\0\0\0\0\0\0\0\0\0\0\0Næ>\0\0\0\0\ÿ)>˝U>N>>N>>\0\0\0\0\0\0\0\0\0\0\0\0\ÿ)>\ÿ)>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0N>>\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0\0B\‘¸>B\‘|>B\‘|>B\‘|>B\‘|>B\‘|>B\‘|>≠û°=','2025-10-30 22:50:20');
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
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_image`
--

LOCK TABLES `product_image` WRITE;
/*!40000 ALTER TABLE `product_image` DISABLE KEYS */;
INSERT INTO `product_image` VALUES (3,7,'/uploads/products/product-1761571671506-162277313.webp','√Åo thun nam Basic - Image 1',NULL,'2025-10-27 20:27:51','2025-10-27 20:27:51'),(4,7,'/uploads/products/product-1761571671507-785924167.webp','√Åo thun nam Basic - Image 2',NULL,'2025-10-27 20:27:51','2025-10-27 20:27:51'),(5,7,'/uploads/products/product-1761571671507-120434999.webp','√Åo thun nam Basic - Image 3',NULL,'2025-10-27 20:27:51','2025-10-27 20:27:51'),(6,7,'/uploads/products/product-1761571671507-582416804.webp','√Åo thun nam Basic - Image 4',NULL,'2025-10-27 20:27:51','2025-10-27 20:27:51'),(7,8,'/uploads/products/product-1761571772411-512142782.jpg','√Åo thun n·ªØ Oversize - Image 1',NULL,'2025-10-27 20:29:32','2025-10-27 20:29:32'),(8,8,'/uploads/products/product-1761571772412-16172775.jpg','√Åo thun n·ªØ Oversize - Image 2',NULL,'2025-10-27 20:29:32','2025-10-27 20:29:32'),(9,8,'/uploads/products/product-1761571772413-712749623.jpg','√Åo thun n·ªØ Oversize - Image 3',NULL,'2025-10-27 20:29:32','2025-10-27 20:29:32'),(10,8,'/uploads/products/product-1761571772417-152343462.jpg','√Åo thun n·ªØ Oversize - Image 4',NULL,'2025-10-27 20:29:32','2025-10-27 20:29:32'),(11,9,'/uploads/products/product-1761571864010-663763311.jpg','Qu·∫ßn jeans nam Slim - Image 1',NULL,'2025-10-27 20:31:04','2025-10-27 20:31:04'),(12,9,'/uploads/products/product-1761571864013-232017124.jpg','Qu·∫ßn jeans nam Slim - Image 2',NULL,'2025-10-27 20:31:04','2025-10-27 20:31:04'),(13,9,'/uploads/products/product-1761571864015-331517908.jpg','Qu·∫ßn jeans nam Slim - Image 3',NULL,'2025-10-27 20:31:04','2025-10-27 20:31:04'),(14,9,'/uploads/products/product-1761571864019-971847247.jpg','Qu·∫ßn jeans nam Slim - Image 4',NULL,'2025-10-27 20:31:04','2025-10-27 20:31:04'),(15,10,'/uploads/products/product-1761571967573-476775031.webp','V√°y xo√® n·ªØ Midi - Image 1',NULL,'2025-10-27 20:32:47','2025-10-27 20:32:47'),(16,10,'/uploads/products/product-1761571967573-768568072.webp','V√°y xo√® n·ªØ Midi - Image 2',NULL,'2025-10-27 20:32:47','2025-10-27 20:32:47'),(17,10,'/uploads/products/product-1761571967575-366043078.webp','V√°y xo√® n·ªØ Midi - Image 3',NULL,'2025-10-27 20:32:47','2025-10-27 20:32:47'),(18,10,'/uploads/products/product-1761571967576-2085638.webp','V√°y xo√® n·ªØ Midi - Image 4',NULL,'2025-10-27 20:32:47','2025-10-27 20:32:47');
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
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_inventory`
--

LOCK TABLES `product_inventory` WRITE;
/*!40000 ALTER TABLE `product_inventory` DISABLE KEYS */;
INSERT INTO `product_inventory` VALUES (1,1,'M',199000.00,30,'2025-10-12 09:38:19','2025-10-12 09:38:19'),(2,1,'L',199000.00,25,'2025-10-12 09:38:19','2025-10-12 09:38:19'),(3,2,'M',349000.00,15,'2025-10-12 09:38:19','2025-10-12 09:38:19'),(4,2,'L',349000.00,10,'2025-10-12 09:38:19','2025-10-12 09:38:19'),(5,3,'M',459000.00,8,'2025-10-12 09:38:19','2025-10-12 09:38:19'),(6,3,'L',459000.00,6,'2025-10-12 09:38:19','2025-10-12 09:38:19'),(9,6,'M',175000.00,100,'2025-10-14 01:22:50','2025-10-14 01:22:50'),(10,7,'S',129000.00,49,'2025-10-23 05:32:43','2025-10-27 20:27:51'),(11,7,'M',129000.00,78,'2025-10-23 05:32:43','2025-10-29 00:11:18'),(12,7,'L',129000.00,60,'2025-10-23 05:32:43','2025-10-27 20:27:51'),(13,8,'S',149000.00,69,'2025-10-23 05:32:43','2025-10-27 20:29:32'),(14,8,'M',149000.00,89,'2025-10-23 05:32:43','2025-10-27 22:44:24'),(15,8,'L',149000.00,40,'2025-10-23 05:32:43','2025-10-27 20:29:32'),(16,9,'S',299000.00,29,'2025-10-23 05:32:43','2025-10-27 22:44:24'),(17,9,'M',299000.00,60,'2025-10-23 05:32:43','2025-10-27 20:31:04'),(18,9,'L',299000.00,40,'2025-10-23 05:32:43','2025-10-27 20:31:04'),(19,10,'S',259000.00,25,'2025-10-23 05:32:43','2025-10-27 20:32:47'),(20,10,'M',259000.00,40,'2025-10-23 05:32:43','2025-10-27 20:32:47'),(21,10,'L',259000.00,35,'2025-10-23 05:32:43','2025-10-27 20:32:47'),(22,11,'S',169000.00,40,'2025-10-23 05:32:43','2025-10-23 05:32:43'),(23,11,'M',169000.00,70,'2025-10-23 05:32:43','2025-10-23 05:32:43'),(24,11,'L',169000.00,55,'2025-10-23 05:32:43','2025-10-23 05:32:43'),(25,12,'S',319000.00,20,'2025-10-23 05:32:43','2025-10-23 05:32:43'),(26,12,'M',319000.00,45,'2025-10-23 05:32:43','2025-10-23 05:32:43'),(27,12,'L',319000.00,35,'2025-10-23 05:32:43','2025-10-23 05:32:43'),(28,13,'S',189000.00,50,'2025-10-23 05:32:43','2025-10-23 05:32:43'),(29,13,'M',189000.00,60,'2025-10-23 05:32:43','2025-10-23 05:32:43'),(30,13,'L',189000.00,40,'2025-10-23 05:32:43','2025-10-23 05:32:43'),(31,14,'S',339000.00,18,'2025-10-23 05:32:43','2025-10-23 05:32:43'),(32,14,'M',339000.00,32,'2025-10-23 05:32:43','2025-10-23 05:32:43'),(33,14,'L',339000.00,25,'2025-10-23 05:32:43','2025-10-23 05:32:43');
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
INSERT INTO `product_tag_map` VALUES (1,1),(2,1),(8,1),(13,1),(7,2),(11,2),(14,3);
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
INSERT INTO `product_text_cache` VALUES (1,'√Åo thun cotton Coolmate Coolmate Th·ªùi trang nam √Åo thun Cotton casual √Åo thun unisex 100% cotton, form r·ªông tho·∫£i m√°i.','2025-10-26 11:20:01'),(2,'Qu·∫ßn jeans Routine slimfit Routine Th·ªùi trang nam Qu·∫ßn jeans Denim casual Qu·∫ßn jeans Routine d√°ng slimfit, co gi√£n nh·∫π.','2025-10-26 11:20:01'),(3,'V√°y x√≤e YODY YODY Th·ªùi trang n·ªØ V√°y V√°y x√≤e ch·∫•t li·ªáu l·ª•a cao c·∫•p, ph√π h·ª£p ƒëi ch∆°i.','2025-10-26 11:20:01'),(6,'Test Tee    ','2025-10-26 11:20:01'),(7,'√Åo thun nam Basic Coolmate Th·ªùi trang nam √Åo thun Cotton sport √Åo thun cotton 2 chi·ªÅu, tho√°ng m√°t, form regular.','2025-10-26 11:20:01'),(8,'√Åo thun n·ªØ Oversize Routine Th·ªùi trang n·ªØ √Åo thun casual V·∫£i m·ªÅm, √≠t nhƒÉn, d√°ng oversize d·ªÖ ph·ªëi.','2025-10-26 11:20:01'),(9,'Qu·∫ßn jeans nam Slim Routine Th·ªùi trang nam Qu·∫ßn jeans Jeans co gi√£n nh·∫π, phom slim t√¥n d√°ng.','2025-10-26 11:20:01'),(10,'V√°y xo√® n·ªØ Midi YODY Th·ªùi trang n·ªØ V√°y Ch·∫•t li·ªáu nh·∫π, t√¥n d√°ng, ph√π h·ª£p d·∫°o ph·ªë.','2025-10-26 11:20:01'),(11,'√Åo thun th·ªÉ thao Unisex Coolmate Th·ªùi trang nam √Åo thun sport Th·∫•m h√∫t nhanh, tho√°ng kh√≠, ph√π h·ª£p t·∫≠p luy·ªán.','2025-10-26 11:20:01'),(12,'Qu·∫ßn jeans n·ªØ Mom-fit YODY Th·ªùi trang n·ªØ Qu·∫ßn jeans Co gi√£n, tho·∫£i m√°i, phom mom-fit hi·ªán ƒë·∫°i.','2025-10-26 11:20:01'),(13,'√Åo thun Unisex Graphic Routine Th·ªùi trang nam √Åo thun Cotton casual In graphic tr·∫ª trung, v·∫£i d√†y d·∫∑n.','2025-10-26 11:20:01'),(14,'V√°y c√¥ng s·ªü tay b·ªìng YODY Th·ªùi trang n·ªØ V√°y office Ch·∫•t li·ªáu m·ªãn, t√¥n d√°ng, ph√π h·ª£p m√¥i tr∆∞·ªùng c√¥ng s·ªü.','2025-10-26 11:20:01');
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
  `rating` tinyint unsigned NOT NULL DEFAULT '5' COMMENT 'ƒêi·ªÉm ƒë√°nh gi√° 1‚Äì5',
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
INSERT INTO `review` VALUES (1,1,3,NULL,NULL,'S√°ch r·∫•t hay, giao h√†ng nhanh!','approved',NULL,'2025-10-14 02:17:35','2025-10-29 23:36:05',5),(2,3,7,22,NULL,'111','pending',NULL,'2025-10-29 23:55:23','2025-10-29 23:55:23',5);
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
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_address`
--

LOCK TABLES `user_address` WRITE;
/*!40000 ALTER TABLE `user_address` DISABLE KEYS */;
INSERT INTO `user_address` VALUES (1,1,'System Administrator','0123456789','123 Admin St','HCMC','VN',1,'2025-10-14 01:22:50','2025-10-14 01:22:50'),(7,3,'Huy Nguy·ªÖn','0945604717','C·∫ßu v·ªìng 2','S602 vinhome grand park','Vietnam',0,'2025-10-27 19:44:06','2025-10-27 19:44:06');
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
) ENGINE=InnoDB AUTO_INCREMENT=168 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_event`
--

LOCK TABLES `user_event` WRITE;
/*!40000 ALTER TABLE `user_event` DISABLE KEYS */;
INSERT INTO `user_event` VALUES (1,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',11,'view','product_page',NULL,1210153,NULL,NULL,NULL,'2025-10-26 03:25:33'),(2,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-26 03:25:35'),(3,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"S\"}','2025-10-26 03:25:37'),(4,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,3990,NULL,NULL,NULL,'2025-10-26 03:25:39'),(5,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',12,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-26 03:25:39'),(6,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',12,'view','product_page',NULL,973788,NULL,NULL,NULL,'2025-10-26 03:41:53'),(7,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-26 03:41:55'),(8,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 06:45:27'),(9,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"S\"}','2025-10-27 06:45:29'),(10,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,18618,NULL,NULL,NULL,'2025-10-27 06:45:45'),(11,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 06:49:32'),(12,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-10-27 06:49:51'),(13,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,702096,NULL,NULL,NULL,'2025-10-27 07:01:14'),(14,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 07:01:14'),(15,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'view','product_page',NULL,3590,NULL,NULL,NULL,'2025-10-27 07:01:18'),(16,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 07:01:18'),(17,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',11,'view','product_page',NULL,17697,NULL,NULL,NULL,'2025-10-27 07:01:35'),(18,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',1,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 07:11:39'),(19,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',1,'view','product_page',NULL,197261,NULL,NULL,NULL,'2025-10-27 07:14:56'),(20,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 07:14:58'),(21,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,404770,NULL,NULL,NULL,'2025-10-27 07:21:43'),(22,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 07:21:43'),(23,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 07:23:00'),(24,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 07:27:40'),(25,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 07:30:16'),(26,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,7524,NULL,NULL,NULL,'2025-10-27 07:30:23'),(27,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 07:30:25'),(28,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',13,'click_reco','pd_similar',1,NULL,NULL,NULL,NULL,'2025-10-27 07:34:18'),(29,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,233724,NULL,NULL,NULL,'2025-10-27 07:34:18'),(30,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',13,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 07:34:18'),(31,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',13,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 07:35:46'),(32,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'click_reco','pd_similar',2,NULL,NULL,NULL,NULL,'2025-10-27 08:21:37'),(33,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',13,'view','product_page',NULL,2750786,NULL,NULL,NULL,'2025-10-27 08:21:37'),(34,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 08:21:37'),(35,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 08:23:15'),(36,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,4256,NULL,NULL,NULL,'2025-10-27 08:23:19'),(37,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:00:29'),(38,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',1,'click_reco','pd_similar',1,NULL,NULL,NULL,NULL,'2025-10-27 20:00:45'),(39,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,15574,NULL,NULL,NULL,'2025-10-27 20:00:45'),(40,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',1,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:00:45'),(41,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',11,'click_reco','pd_similar',3,NULL,NULL,NULL,NULL,'2025-10-27 20:00:46'),(42,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',1,'view','product_page',NULL,1603,NULL,NULL,NULL,'2025-10-27 20:00:46'),(43,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:00:46'),(44,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'click_reco','pd_similar',4,NULL,NULL,NULL,NULL,'2025-10-27 20:00:49'),(45,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',11,'view','product_page',NULL,3181,NULL,NULL,NULL,'2025-10-27 20:00:50'),(46,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:00:50'),(47,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-10-27 20:00:56'),(48,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,1872997,NULL,NULL,NULL,'2025-10-27 20:32:03'),(49,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:33:28'),(50,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',11,'view','product_page',NULL,2352,NULL,NULL,NULL,'2025-10-27 20:33:31'),(51,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:33:32'),(52,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'view','product_page',NULL,2927,NULL,NULL,NULL,'2025-10-27 20:33:34'),(53,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:33:35'),(54,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,78025,NULL,NULL,NULL,'2025-10-27 20:34:53'),(55,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:34:55'),(56,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:35:16'),(57,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'view','product_page',NULL,917476,NULL,NULL,NULL,'2025-10-27 20:50:12'),(58,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:50:14'),(59,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,186552,NULL,NULL,NULL,'2025-10-27 20:53:20'),(60,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:53:33'),(61,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,1134012,NULL,NULL,NULL,'2025-10-27 20:54:10'),(62,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,36681,NULL,NULL,NULL,'2025-10-27 20:54:10'),(63,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:54:10'),(64,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:54:10'),(65,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:54:14'),(66,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,207973,NULL,NULL,NULL,'2025-10-27 20:57:38'),(67,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,203667,NULL,NULL,NULL,'2025-10-27 20:57:38'),(68,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:57:38'),(69,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 20:57:38'),(70,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 21:01:48'),(71,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,279191,NULL,NULL,NULL,'2025-10-27 21:02:17'),(72,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,85470,NULL,NULL,NULL,'2025-10-27 21:03:14'),(73,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 21:03:40'),(74,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'view','product_page',NULL,6003929,NULL,NULL,NULL,'2025-10-27 22:43:44'),(75,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 22:43:46'),(76,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,7495,NULL,NULL,NULL,'2025-10-27 22:43:54'),(77,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-27 22:43:55'),(78,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"S\"}','2025-10-27 22:43:57'),(79,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'view','product_page',NULL,5032,NULL,NULL,NULL,'2025-10-27 22:44:00'),(80,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 22:56:18'),(81,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:01:09'),(82,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,124481,NULL,NULL,NULL,'2025-10-28 23:03:13'),(83,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',10,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:09:29'),(84,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',10,'view','product_page',NULL,8862,NULL,NULL,NULL,'2025-10-28 23:09:38'),(85,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:09:40'),(86,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,155964,NULL,NULL,NULL,'2025-10-28 23:12:16'),(87,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:12:16'),(88,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:12:23'),(89,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,5075,NULL,NULL,NULL,'2025-10-28 23:12:28'),(90,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:12:30'),(91,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,8953,NULL,NULL,NULL,'2025-10-28 23:12:39'),(92,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:12:39'),(93,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,1009,NULL,NULL,NULL,'2025-10-28 23:12:40'),(94,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:12:40'),(95,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'click_reco','pd_similar',3,NULL,NULL,NULL,NULL,'2025-10-28 23:13:06'),(96,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,25851,NULL,NULL,NULL,'2025-10-28 23:13:06'),(97,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:13:06'),(98,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'click_reco','pd_similar',4,NULL,NULL,NULL,NULL,'2025-10-28 23:13:08'),(99,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,1950,NULL,NULL,NULL,'2025-10-28 23:13:08'),(100,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:13:08'),(101,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,1317,NULL,NULL,NULL,'2025-10-28 23:13:09'),(102,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:16:28'),(103,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:22:45'),(104,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:28:08'),(105,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:31:33'),(106,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',14,'click_reco','pd_similar',8,NULL,NULL,NULL,NULL,'2025-10-28 23:31:38'),(107,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,5516,NULL,NULL,NULL,'2025-10-28 23:31:38'),(108,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',14,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:31:38'),(109,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',10,'click_reco','pd_similar',1,NULL,NULL,NULL,NULL,'2025-10-28 23:31:41'),(110,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',14,'view','product_page',NULL,2634,NULL,NULL,NULL,'2025-10-28 23:31:41'),(111,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',10,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:31:41'),(112,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',10,'view','product_page',NULL,4407,NULL,NULL,NULL,'2025-10-28 23:31:46'),(113,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:42:26'),(114,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'view','product_page',NULL,3882,NULL,NULL,NULL,'2025-10-28 23:42:30'),(115,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:42:32'),(116,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'click_reco','pd_similar',4,NULL,NULL,NULL,NULL,'2025-10-28 23:42:36'),(117,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,3653,NULL,NULL,NULL,'2025-10-28 23:42:36'),(118,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:42:36'),(119,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:49:44'),(120,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:51:50'),(121,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'click_reco','pd_similar',3,NULL,NULL,NULL,NULL,'2025-10-28 23:51:54'),(122,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,3971,NULL,NULL,NULL,'2025-10-28 23:51:54'),(123,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:51:54'),(124,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-28 23:52:05'),(125,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,1140090,NULL,NULL,NULL,'2025-10-29 00:10:54'),(126,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-29 00:10:57'),(127,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-10-29 00:10:59'),(128,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,1437,NULL,NULL,NULL,'2025-10-29 00:10:59'),(129,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-29 00:11:10'),(130,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'add_to_cart','product_page',NULL,NULL,NULL,NULL,'{\"size_selected\": \"M\"}','2025-10-29 00:11:11'),(131,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,3225,NULL,NULL,NULL,'2025-10-29 00:11:13'),(132,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,1190009,NULL,NULL,NULL,'2025-10-29 00:11:55'),(133,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',9,'view','product_page',NULL,5675370,NULL,NULL,NULL,'2025-10-29 00:57:21'),(134,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-29 00:57:22'),(135,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-29 14:10:33'),(136,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,68065,NULL,NULL,NULL,'2025-10-29 14:11:41'),(137,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-31 05:52:17'),(138,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',13,'click_reco','pd_similar',3,NULL,NULL,NULL,NULL,'2025-10-31 06:07:00'),(139,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,432959,NULL,NULL,NULL,'2025-10-31 06:07:00'),(140,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',13,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-31 06:07:00'),(141,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'click_reco','pd_similar',3,NULL,NULL,NULL,NULL,'2025-10-31 06:07:01'),(142,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',13,'view','product_page',NULL,1120,NULL,NULL,NULL,'2025-10-31 06:07:01'),(143,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-31 06:07:01'),(144,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',1,'click_reco','pd_similar',2,NULL,NULL,NULL,NULL,'2025-10-31 06:07:26'),(145,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,24933,NULL,NULL,NULL,'2025-10-31 06:07:26'),(146,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',1,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-31 06:07:26'),(147,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'click_reco','pd_similar',1,NULL,NULL,NULL,NULL,'2025-10-31 06:07:35'),(148,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',1,'view','product_page',NULL,9466,NULL,NULL,NULL,'2025-10-31 06:07:35'),(149,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-31 06:07:35'),(150,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',11,'click_reco','pd_similar',2,NULL,NULL,NULL,NULL,'2025-10-31 06:10:57'),(151,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',7,'view','product_page',NULL,201826,NULL,NULL,NULL,'2025-10-31 06:10:57'),(152,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-31 06:10:57'),(153,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'click_reco','pd_similar',4,NULL,NULL,NULL,NULL,'2025-10-31 06:11:12'),(154,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',11,'view','product_page',NULL,15554,NULL,NULL,NULL,'2025-10-31 06:11:12'),(155,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-31 06:11:12'),(156,NULL,'425db0d2-41f9-4a3a-8b15-7a60378f8ab9',8,'view','product_page',NULL,160451,NULL,NULL,NULL,'2025-10-31 06:13:53'),(157,NULL,'0c7cb344-080d-46ab-9c6c-ae2dfca562aa',8,'view','postman_test',NULL,NULL,NULL,NULL,NULL,'2025-10-31 06:16:27'),(158,3,NULL,8,'view','postman_test',NULL,NULL,NULL,NULL,NULL,'2025-10-31 06:19:29'),(159,3,NULL,8,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-31 06:59:35'),(160,3,NULL,11,'click_reco','pd_similar',4,NULL,NULL,NULL,NULL,'2025-10-31 06:59:57'),(161,3,NULL,8,'view','product_page',NULL,22341,NULL,NULL,NULL,'2025-10-31 06:59:57'),(162,3,NULL,11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-31 06:59:57'),(163,3,NULL,9,'click_reco','pd_similar',8,NULL,NULL,NULL,NULL,'2025-10-31 07:17:22'),(164,3,NULL,11,'view','product_page',NULL,1045055,NULL,NULL,NULL,'2025-10-31 07:17:22'),(165,3,NULL,9,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-31 07:17:22'),(166,3,NULL,9,'view','product_page',NULL,1265377,NULL,NULL,NULL,'2025-10-31 07:38:27'),(167,3,NULL,11,'detail','product_page',NULL,NULL,NULL,NULL,NULL,'2025-10-31 07:38:27');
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
INSERT INTO `user_role` VALUES (1,1),(2,2),(2,3);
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
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin','System','Administrator','0123456789','admin@shop.com','$2a$10$FqAmo3Oa16vGECKzzXrB9uYMPavloPw8nywvifBztbZIV8ytkgXdC','active',NULL,'2025-10-11 02:05:09','2025-10-11 05:20:37'),(2,'customer1','Nam','Nguyen','0909123456','nam.nguyen@example.com','$2a$10$Qmk1uUe2ddz2brtMZw.Wzeq1AaTRpRScnZr5ErnXH7a6dIjzJFSZu','active',NULL,'2025-10-14 00:59:48','2025-10-14 00:59:48'),(3,'huynguyen@gmail.com','Huy','Nguy·ªÖn','0945604717','huynguyen@gmail.com','$2a$10$GLOc3jgUoMypqojquxc5puv0/whTyeEMtX5almz7vb8vHpggiNex2','active',NULL,'2025-10-21 03:17:55','2025-10-21 03:17:55');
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

-- Dump completed on 2025-10-31 18:25:15
