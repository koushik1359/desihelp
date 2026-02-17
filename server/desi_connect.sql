-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Feb 05, 2026 at 07:59 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `desi_connect`
--

-- --------------------------------------------------------

--
-- Table structure for table `activity_logs`
--

CREATE TABLE `activity_logs` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `action` varchar(255) DEFAULT NULL,
  `ip_address` varchar(50) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `activity_logs`
--

INSERT INTO `activity_logs` (`id`, `user_id`, `action`, `ip_address`, `created_at`) VALUES
(1, 1, 'Posted a new ad: Part-time Cashier Needed', '192.168.1.11', '2025-10-07 17:48:50'),
(2, 2, 'Added ad to favorites: Moving Sale', '192.168.1.25', '2025-10-07 17:48:50'),
(3, 3, 'Sent a message about carpool', '192.168.1.30', '2025-10-07 17:48:50');

-- --------------------------------------------------------

--
-- Table structure for table `ads`
--

CREATE TABLE `ads` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `category_id` int(11) NOT NULL,
  `title` varchar(150) NOT NULL,
  `description` text NOT NULL,
  `price` decimal(10,2) DEFAULT NULL,
  `location` varchar(1000) DEFAULT NULL,
  `contact_email` varchar(120) DEFAULT NULL,
  `contact_phone` varchar(20) DEFAULT NULL,
  `fields` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`fields`)),
  `status` enum('active','pending','expired','deleted') DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `ads`
--

INSERT INTO `ads` (`id`, `user_id`, `category_id`, `title`, `description`, `price`, `location`, `contact_email`, `contact_phone`, `fields`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 5, 'Ride from New York to Washington DC – Comfortable SUV', 'Offering a ride from New York to Washington DC on Nov 10th morning. Spacious SUV with AC and music system. 3 seats available.', 45.00, 'New York', 'nydc.ride1@carpoolhub.us', '+1 917-440-2831', '{\n  \"from_location\": {\"lat\": \"40.7128\", \"lng\": \"-74.0060\", \"address\": \"Times Square, New York, NY\"},\n  \"to_location\": {\"lat\": \"38.9072\", \"lng\": \"-77.0369\", \"address\": \"Union Station, Washington DC\"},\n  \"date_time\": \"2025-11-10T07:30:00\",\n  \"seats_available\": 3,\n  \"vehicle_type\": \"SUV\",\n  \"contribution\": \"Fuel share - $45 per person\",\n  \"description\": \"Comfortable SUV ride from NY to DC. Spacious, clean, and music-friendly.\"\n}', 'active', '2025-10-31 06:00:00', '2026-01-22 15:47:40'),
(19, 1, 3, 'Spacious 2BHK Apartment near Downtown', 'Fully furnished 2-bedroom apartment with high-speed Wi-Fi, air conditioning, and a private balcony. Perfect for professionals or small families.', 2200.00, '{\"lat\":40.730610,\"lng\":-73.935242,\"address\":\"East Village, New York, NY, USA\"}', 'contact.nyapt19@renthub.us', '+1 212-456-7890', '{\"property_type\":\"Apartment\",\"rent_amount\":\"2200\",\"available_from\":\"2025-10-29\",\"furnishing\":\"Furnished\",\"preferred_gender\":\"Any\",\"description\":\"Fully furnished 2-bedroom apartment with Wi-Fi, washer/dryer, and city view. Ideal for young professionals or couples.\",\"room_type\":\"Private\"}', 'pending', '2025-10-16 21:15:12', '2025-12-11 17:43:25'),
(20, 1, 3, 'Modern 3-Bedroom Condo with Balcony', 'Spacious 3-bedroom condo featuring modern interiors, stainless steel kitchen, and 24/7 concierge service. Ideal for families.', 3600.00, '{\"lat\":37.774929,\"lng\":-122.419416,\"address\":\"Mission Bay, San Francisco, CA, USA\"}', 'info.sfcondo20@renthub.us', '+1 415-333-9821', '{\"property_type\":\"Condo\",\"rent_amount\":\"3600\",\"available_from\":\"2025-11-05\",\"furnishing\":\"Semi-Furnished\",\"preferred_gender\":\"Family\",\"description\":\"Modern 3-bedroom condo with high-end appliances, balcony, and secure parking. Perfect for families.\",\"room_type\":\"Entire Property\"}', 'active', '2025-10-16 21:20:21', '2026-01-06 14:44:52'),
(21, 1, 3, 'Cozy 2-Bed Apartment Close to Metro', 'Charming 2-bedroom apartment near metro, fully furnished with Wi-Fi, AC, and balcony. Great for working professionals.', 1800.00, '{\"lat\":38.907192,\"lng\":-77.036871,\"address\":\"Dupont Circle, Washington, D.C., USA\"}', 'stay.dc21@renthub.us', '+1 202-908-5542', '{\"property_type\":\"Apartment\",\"rent_amount\":\"1800\",\"available_from\":\"2025-10-28\",\"furnishing\":\"Furnished\",\"preferred_gender\":\"Any\",\"description\":\"Cozy apartment near metro with Wi-Fi, AC, and balcony view. Ideal for city commuters.\",\"room_type\":\"Private\"}', 'active', '2025-10-16 21:48:27', '2026-01-06 14:42:37'),
(25, 1, 4, 'Luxury 1-Bed Studio near Tech Park', 'Luxury studio with smart TV, fast internet, and kitchenette. Perfect for IT employees or singles.', 1600.00, '{\"lat\":37.394694,\"lng\":-122.150277,\"address\":\"Mountain View, CA, USA\"}', 'book.mv25@renthub.us', '+1 650-908-2314', '{\"property_type\":\"Studio\",\"rent_amount\":\"1600\",\"available_from\":\"2025-10-30\",\"furnishing\":\"Fully Furnished\",\"preferred_gender\":\"Any\",\"description\":\"Luxury studio near tech companies with Wi-Fi, smart TV, and modern design.\",\"room_type\":\"Private\"}', 'active', '2025-10-28 15:08:25', '2026-01-06 14:41:55'),
(26, 1, 3, 'Affordable 2-Bed Apartment in Quiet Neighborhood', 'Affordable 2-bedroom home in a quiet area with basic furnishings and parking included.', 1400.00, '{\"lat\":34.052235,\"lng\":-118.243683,\"address\":\"Pasadena, Los Angeles, CA, USA\"}', 'rent.pasadena26@renthub.us', '+1 323-555-8421', '{\"property_type\":\"Apartment\",\"rent_amount\":\"1400\",\"available_from\":\"2025-11-01\",\"furnishing\":\"Semi-Furnished\",\"preferred_gender\":\"Family\",\"description\":\"Affordable 2-bedroom apartment in a peaceful neighborhood with parking space.\",\"room_type\":\"Private\"}', 'active', '2025-10-28 15:09:37', '2026-01-06 14:40:59'),
(29, 1, 3, 'Elegant 3-Bed Apartment with City View', 'Elegant 3-bedroom apartment with designer furniture, spacious living area, and skyline view.', 3200.00, '{\"lat\":41.878113,\"lng\":-87.629799,\"address\":\"South Loop, Chicago, IL, USA\"}', 'deals.chicago29@renthub.us', '+1 312-890-4320', '{\"property_type\":\"Apartment\",\"rent_amount\":\"3200\",\"available_from\":\"2025-11-03\",\"furnishing\":\"Furnished\",\"preferred_gender\":\"Any\",\"description\":\"Elegant 3-bedroom apartment with premium furniture, Wi-Fi, and balcony view.\",\"room_type\":\"Entire Property\"}', 'active', '2025-10-28 15:46:24', '2025-10-30 21:39:35'),
(30, 1, 3, 'Brand New 2-Bed Apartment near Shopping Mall', 'Brand new 2-bedroom apartment with modular kitchen, washer, AC, and Wi-Fi. Ready to move in.', 2000.00, '{\"lat\":32.776665,\"lng\":-96.796989,\"address\":\"Uptown, Dallas, TX, USA\"}', 'enquiry.dallas30@renthub.us', '+1 469-555-2980', '{\"property_type\":\"Apartment\",\"rent_amount\":\"2000\",\"available_from\":\"2025-11-02\",\"furnishing\":\"Fully Furnished\",\"preferred_gender\":\"Any\",\"description\":\"Brand new 2-bedroom apartment near shopping district with modern kitchen and AC.\",\"room_type\":\"Private\"}', 'active', '2025-10-28 15:46:43', '2025-10-30 21:39:35'),
(31, 1, 3, 'Cozy 1-Bed Apartment in Gated Community', 'Comfortable 1-bedroom apartment in gated community with Wi-Fi, 24/7 security, and power backup.', 1500.00, '{\"lat\":29.760427,\"lng\":-95.369804,\"address\":\"Midtown, Houston, TX, USA\"}', 'lease.houston31@renthub.us', '+1 832-455-2234', '{\"property_type\":\"Apartment\",\"rent_amount\":\"1500\",\"available_from\":\"2025-10-31\",\"furnishing\":\"Semi-Furnished\",\"preferred_gender\":\"Couples\",\"description\":\"Cozy 1-bedroom in gated community with security and Wi-Fi.\",\"room_type\":\"Private\"}', 'active', '2025-10-28 15:47:21', '2025-10-30 21:39:35'),
(40, 1, 3, 'Spacious 4-Bed Villa with Private Garden', 'Luxurious 4-bedroom villa with private backyard, solar panels, and designer interiors.', 5800.00, '{\"lat\":33.448376,\"lng\":-112.074036,\"address\":\"Arcadia, Phoenix, AZ, USA\"}', 'villa.phoenix40@renthub.us', '+1 602-771-2341', '{\"property_type\":\"Villa\",\"rent_amount\":\"5800\",\"available_from\":\"2025-11-10\",\"furnishing\":\"Fully Furnished\",\"preferred_gender\":\"Family\",\"description\":\"Spacious 4-bedroom villa with garden, solar power, and premium interiors.\",\"room_type\":\"Entire Property\"}', 'active', '2025-10-28 16:12:32', '2025-10-30 21:39:35'),
(41, 1, 3, 'Compact 2-Bed Apartment near Airport', 'Compact 2-bedroom apartment near airport with parking, Wi-Fi, and semi-furnished setup.', 1700.00, '{\"lat\":36.084621,\"lng\":-115.153740,\"address\":\"Paradise, Las Vegas, NV, USA\"}', 'goa.lasvegas41@renthub.us', '+1 702-651-1199', '{\"property_type\":\"Apartment\",\"rent_amount\":\"1700\",\"available_from\":\"2025-11-04\",\"furnishing\":\"Semi-Furnished\",\"preferred_gender\":\"Any\",\"description\":\"Compact apartment near airport with Wi-Fi and parking. Great for travelers.\",\"room_type\":\"Private\"}', 'active', '2025-10-28 16:13:53', '2025-10-30 21:39:35'),
(42, 1, 3, 'Premium 3-Bed Apartment in High-Rise Building', 'Premium 3-bedroom apartment in a high-rise tower with gym access, modern kitchen, and fast internet.', 4200.00, '{\"lat\":47.606209,\"lng\":-122.332069,\"address\":\"Downtown, Seattle, WA, USA\"}', 'central.seattle42@renthub.us', '+1 206-988-4400', '{\"property_type\":\"Apartment\",\"rent_amount\":\"4200\",\"available_from\":\"2025-11-08\",\"furnishing\":\"Furnished\",\"preferred_gender\":\"Any\",\"description\":\"Premium 3-bedroom high-rise apartment with gym, balcony, and Wi-Fi.\",\"room_type\":\"Entire Property\"}', 'active', '2025-10-28 16:21:32', '2025-10-30 21:39:35'),
(43, 1, 3, 'Well-Maintained 2-Bed Apartment with Parking', 'Well-maintained 2-bedroom apartment with covered parking, balcony, and all essential furniture.', 1900.00, '{\"lat\":39.739236,\"lng\":-104.990251,\"address\":\"Capitol Hill, Denver, CO, USA\"}', 'flat.denver43@renthub.us', '+1 303-998-7712', '{\"property_type\":\"Apartment\",\"rent_amount\":\"1900\",\"available_from\":\"2025-10-29\",\"furnishing\":\"Furnished\",\"preferred_gender\":\"Family\",\"description\":\"2-bedroom apartment with balcony and covered parking. Great for small families.\",\"room_type\":\"Private\"}', 'active', '2025-10-28 16:24:14', '2025-10-30 21:39:35'),
(44, 1, 3, 'Bright and Airy 2-Bed Apartment near School Zone', 'Bright and airy 2-bedroom apartment near schools with Wi-Fi, AC, and modern kitchen.', 2000.00, '{\"lat\":42.360082,\"lng\":-71.058880,\"address\":\"Cambridge, Boston, MA, USA\"}', 'gajuwaka.boston44@renthub.us', '+1 617-401-8809', '{\"property_type\":\"Apartment\",\"rent_amount\":\"2000\",\"available_from\":\"2025-11-06\",\"furnishing\":\"Furnished\",\"preferred_gender\":\"Any\",\"description\":\"2-bedroom apartment near schools with modern kitchen and Wi-Fi.\",\"room_type\":\"Private\"}', 'active', '2025-10-28 16:26:17', '2025-10-30 21:39:35'),
(45, 1, 3, 'Modern 1-Bed Apartment in Downtown Area', 'Modern 1-bedroom apartment downtown with elevator, security, and all essential amenities.', 1700.00, '{\"lat\":30.267153,\"lng\":-97.743057,\"address\":\"Downtown, Austin, TX, USA\"}', 'home.austin45@renthub.us', '+1 512-921-6543', '{\"property_type\":\"Studio\",\"rent_amount\":\"1700\",\"available_from\":\"2025-11-02\",\"furnishing\":\"Fully Furnished\",\"preferred_gender\":\"Any\",\"description\":\"Modern 1-bedroom apartment with elevator, Wi-Fi, and security. Ideal for professionals.\",\"room_type\":\"Private\"}', 'active', '2025-10-28 16:26:56', '2025-10-30 21:39:35'),
(46, 1, 3, 'Stylish Studio Apartment near Central Park', 'Compact yet stylish studio apartment with high-speed Wi-Fi, smart home lighting, and shared laundry. Ideal for students or solo professionals.', 2100.00, '{\"lat\":38.774310815692715,\"lng\":-76.93359464406969,\"address\":\"8218, Birdsong Drive, Fort Washington, Prince George\'s County, Maryland, 20744, United S', 'stay.ny46@renthub.us', '+1 212-602-7781', '\"{\\\"property_type\\\":\\\"Apartment\\\",\\\"room_type\\\":\\\"Private\\\",\\\"rent_amount\\\":\\\"7574\\\",\\\"available_from\\\":\\\"2025-10-28\\\",\\\"furnishing\\\":\\\"Furnished\\\",\\\"preferred_gender\\\":\\\"Male\\\",\\\"description\\\":\\\"FGHSFG\\\"}\"', 'active', '2025-10-28 16:27:40', '2025-10-30 21:43:55'),
(47, 1, 3, 'Luxury 2-Bed Condo with Ocean View', 'Beautiful 2-bedroom condo with panoramic ocean view, gym access, and concierge service. Located in a prime coastal area.', 4800.00, '{\"lat\":38.774310815692715,\"lng\":-76.93359464406969,\"address\":\"8218, Birdsong Drive, Fort Washington, Prince George\'s County, Maryland, 20744, United S', 'lux.santamonica47@renthub.us', '+1 424-332-1190', '\"{\\\"property_type\\\":\\\"Apartment\\\",\\\"room_type\\\":\\\"Private\\\",\\\"rent_amount\\\":\\\"7574\\\",\\\"available_from\\\":\\\"2025-10-28\\\",\\\"furnishing\\\":\\\"Furnished\\\",\\\"preferred_gender\\\":\\\"Male\\\",\\\"description\\\":\\\"FGHSFG\\\"}\"', 'active', '2025-10-28 17:36:06', '2025-10-30 21:43:55'),
(48, 1, 3, 'Spacious 3-Bed Townhouse in Family-Friendly Area', 'Beautiful 3-bedroom townhouse with garage, backyard, and open-plan kitchen. Located in a peaceful residential neighborhood.', 2900.00, '{\"lat\":38.774310815692715,\"lng\":-76.93359464406969,\"address\":\"8218, Birdsong Drive, Fort Washington, Prince George\'s County, Maryland, 20744\"}', 'townhouse.atl48@renthub.us', '+1 470-602-4470', '\"{\\\"property_type\\\":\\\"Apartment\\\",\\\"room_type\\\":\\\"Private\\\",\\\"rent_amount\\\":\\\"2000\\\",\\\"available_from\\\":\\\"2025-10-29\\\",\\\"furnishing\\\":\\\"Furnished\\\",\\\"preferred_gender\\\":\\\"Any\\\",\\\"description\\\":\\\"You can vecate\\\"}\"', 'active', '2025-10-28 20:33:11', '2025-10-30 21:43:55'),
(49, 1, 3, 'Spacious 2BHK Apartment near City Center', 'Fully furnished 2BHK room available with Wi-Fi, AC, washing machine, and balcony view. Ideal for working professionals or small families.', 450.00, '{\"lat\":17.809408,\"lng\":83.345408,\"address\":\"SBI Colony, Lachchakondupalem, Visakhapatnam (Rural), Visakhapatnam, Andhra Pradesh, 530041, India\"}', 'kalingaramarao181@gmail.com', '07730020465', '\"{\\\"property_type\\\":\\\"Apartment\\\",\\\"rent_amount\\\":\\\"450\\\",\\\"available_from\\\":\\\"2025-10-29\\\",\\\"furnishing\\\":\\\"Furnished\\\",\\\"preferred_gender\\\":\\\"Any\\\",\\\"description\\\":\\\"Fully furnished 2BHK room available with Wi-Fi, AC, washing machine, and balcony view. Ideal for working professionals or small families.\\\",\\\"room_type\\\":\\\"Private\\\"}\"', 'active', '2025-10-28 20:43:03', '2025-10-29 21:20:34'),
(50, 1, 3, 'Modern 2-Bed Apartment near University Campus', 'Newly built 2-bedroom apartment with study area, balcony, and high-speed internet. Great for students or remote workers.', 1850.00, '{\"lat\":38.774310815692715,\"lng\":-76.93359464406969,\"address\":\"8218, Birdsong Drive, Fort Washington, Prince George\'s County, Maryland, 20744, United S', 'apt.minneapolis50@renthub.us', '+1 612-554-8821', '\"{\\\"property_type\\\":\\\"Apartment\\\",\\\"room_type\\\":\\\"Private\\\",\\\"rent_amount\\\":\\\"500\\\",\\\"available_from\\\":\\\"2025-10-30\\\",\\\"furnishing\\\":\\\"Furnished\\\",\\\"preferred_gender\\\":\\\"Any\\\",\\\"description\\\":\\\"Room For Rent\\\"}\"', 'active', '2025-10-29 21:00:47', '2025-10-30 21:43:56'),
(51, 1, 3, 'Luxury 3BHK Villa near Gajuwaka Junction', 'Modern 1BHK apartment with a full kitchen, high-speed Wi-Fi, washer/dryer, and balcony view. Walking distance to tech offices and cafes. Perfect for young professionals.', 900.00, '{\"lat\":38.90112779271318,\"lng\":-77.20459029078486,\"address\":\"Pimmit Drive, Idylwood, Fairfax County, Virginia, 22043, United States\"}', 'rentals@sjhomesusa.com', '+1-408-555-2398', '\"{\\\"property_type\\\":\\\"Apartment\\\",\\\"room_type\\\":\\\"Shared\\\",\\\"rent_amount\\\":\\\"900\\\",\\\"available_from\\\":\\\"2025-10-31\\\",\\\"furnishing\\\":\\\"Furnished\\\",\\\"preferred_gender\\\":\\\"Any\\\",\\\"description\\\":\\\"Spacious 3BHK villa with garden, car parking, and modular kitchen. Close to Gajuwaka market and schools. Perfect for families.\\\"}\"', 'active', '2025-10-31 14:29:53', '2025-10-31 14:29:53'),
(52, 1, 3, 'Cozy 1BHK Apartment near Downtown San Jose', 'Modern 1BHK apartment with a full kitchen, high-speed Wi-Fi, washer/dryer, and balcony view. Walking distance to tech offices and cafes. Perfect for young professionals.', 500.00, '{\"lat\":34.98131550457438,\"lng\":-82.20703147351743,\"address\":\"9, Rollingreen Road, Fairway Estates, Greer, Spartanburg County, South Carolina, 29651, United States\"}', 'kalingaramarao181@gmail.com', '07730020465', '\"{\\\"property_type\\\":\\\"Apartment\\\",\\\"room_type\\\":\\\"Private\\\",\\\"rent_amount\\\":\\\"600\\\",\\\"available_from\\\":\\\"2025-11-01\\\",\\\"furnishing\\\":\\\"Furnished\\\",\\\"preferred_gender\\\":\\\"Any\\\",\\\"description\\\":\\\"Modern 1BHK apartment with a full kitchen, high-speed Wi-Fi, washer/dryer, and balcony view. Walking distance to tech offices and cafes. Perfect for young professionals.\\\"}\"', 'active', '2025-10-31 18:50:10', '2025-10-31 18:50:10'),
(56, 1, 5, 'Morning Ride from Seattle to Portland', 'Leaving Seattle early morning for Portland. Comfortable SUV with 3 seats available. Coffee stop on the way', 35.00, '{\"lat\":38.71028913694848,\"lng\":-82.50000715255739,\"address\":\"Symmes Township, Lawrence County, Ohio, 45688, United States of America\"}', 'sd.la8@carpoolhub.us', '+1 619-980-4471', '\"{\\\"description\\\":\\\"Leaving Seattle early morning for Portland. Comfortable SUV with 3 seats available. Coffee stop on the way.\\\",\\\"from_location\\\":{\\\"lat\\\":36.5834331834646,\\\"lng\\\":-442.29492276906973},\\\"to_location\\\":{\\\"lat\\\":41.80999447797658,\\\"lng\\\":-76.34765803813934},\\\"date\\\":\\\"2025-11-07\\\",\\\"time\\\":\\\"6:00\\\",\\\"seats_available\\\":\\\"3\\\",\\\"vehicle_type\\\":\\\"Car\\\",\\\"contribution\\\":\\\"Fuel share - $35 per person\\\"}\"', 'active', '2025-11-07 17:33:08', '2025-11-07 17:33:08'),
(58, 1, 5, 'Daily Carpool from Mountain View to San Francisco', 'Daily office commute from Mountain View to downtown San Francisco. Sedan with AC and comfortable seats. Leaves every weekday at 8 AM.', 25.00, 'Mountain View', 'mv.sf2@carpoolhub.us', '+1 650-233-7810', '{\n  \"from_location\": {\"lat\": \"37.3861\", \"lng\": \"-122.0839\", \"address\": \"Castro Street, Mountain View, CA\"},\n  \"to_location\": {\"lat\": \"37.7749\", \"lng\": \"-122.4194\", \"address\": \"Market Street, San Francisco, CA\"},\n  \"date_time\": \"2025-11-03T08:00:00\",\n  \"seats_available\": 2,\n  \"vehicle_type\": \"Sedan\",\n  \"contribution\": \"Fuel share - $25 per ride\",\n  \"description\": \"Comfortable weekday carpool from Mountain View to SF. AC and quiet ride.\"\n}', 'active', '2025-10-31 06:00:00', '2026-01-27 19:28:52'),
(59, 1, 5, 'Weekend Ride from Los Angeles to Las Vegas', 'Heading to Las Vegas on Friday evening, returning Sunday night. Comfortable sedan with 2 available seats. Split fuel cost.', 60.00, 'Los Angeles', 'la.lv3@carpoolhub.us', '+1 323-991-4415', '{\n  \"from_location\": {\"lat\": \"34.0522\", \"lng\": \"-118.2437\", \"address\": \"Downtown Los Angeles, CA\"},\n  \"to_location\": {\"lat\": \"36.1699\", \"lng\": \"-115.1398\", \"address\": \"The Strip, Las Vegas, NV\"},\n  \"date_time\": \"2025-11-07T17:00:00\",\n  \"seats_available\": 2,\n  \"vehicle_type\": \"Sedan\",\n  \"contribution\": \"Fuel split - $60 per person round trip\",\n  \"description\": \"Weekend trip to Vegas. Comfortable sedan, friendly driver, and good music!\"\n}', 'active', '2025-10-31 06:00:00', '2026-01-22 18:05:59'),
(60, 1, 5, 'Carpool from Dallas to Houston – Morning Ride', 'Leaving Dallas to Houston on Nov 12th at 6:30 AM. Toyota Corolla with 3 available seats. Friendly driver with good driving record.', 40.00, 'Dallas', 'dal.hou4@carpoolhub.us', '+1 469-742-3188', '{\r\n  \"from_location\": {\"lat\": \"32.7767\", \"lng\": \"-96.7970\", \"address\": \"Downtown Dallas, TX\"},\r\n  \"to_location\": {\"lat\": \"29.7604\", \"lng\": \"-95.3698\", \"address\": \"Midtown Houston, TX\"},\r\n  \"date_time\": \"2025-11-12T06:30:00\",\r\n  \"seats_available\": 3,\r\n  \"vehicle_type\": \"Sedan\",\r\n  \"contribution\": \"Fuel share - $40 per person\",\r\n  \"description\": \"Smooth morning ride to Houston with AC and safe driving. Light luggage allowed.\"\r\n}', 'active', '2025-10-31 06:00:00', '2025-10-31 06:00:00'),
(61, 1, 5, 'Evening Ride from Chicago to Milwaukee', 'Offering an evening carpool from Chicago to Milwaukee. Clean car with AC and Wi-Fi hotspot. 2 seats available.', 30.00, 'Chicago', 'chi.mke5@carpoolhub.us', '+1 312-880-6621', '{\r\n  \"from_location\": {\"lat\": \"41.8781\", \"lng\": \"-87.6298\", \"address\": \"The Loop, Chicago, IL\"},\r\n  \"to_location\": {\"lat\": \"43.0389\", \"lng\": \"-87.9065\", \"address\": \"Downtown Milwaukee, WI\"},\r\n  \"date_time\": \"2025-11-09T17:30:00\",\r\n  \"seats_available\": 2,\r\n  \"vehicle_type\": \"Hatchback\",\r\n  \"contribution\": \"Fuel share - $30 per seat\",\r\n  \"description\": \"Comfortable evening drive to Milwaukee. Clean car, Wi-Fi, and friendly driver.\"\r\n}', 'active', '2025-10-31 06:00:00', '2025-10-31 06:00:00'),
(62, 5, 5, 'Fuel share - $35 per person', 'Fuel share - $35 per person', 100.00, '{\"lat\":17.8061312,\"lng\":83.345408,\"address\":\"SBI Colony, Lachchakondupalem, Visakhapatnam (Rural), Visakhapatnam, Andhra Pradesh, 530041, India\"}', 'kalinga@gmail.com', '89454894', '\"{\\\"from_location\\\":{\\\"lat\\\":40.0841443560403,\\\"lng\\\":-76.61132991313936,\\\"address\\\":\\\"Newyork\\\"},\\\"to_location\\\":{\\\"lat\\\":38.12039435227625,\\\"lng\\\":-77.37304776906969},\\\"date\\\":\\\"2025-11-07\\\",\\\"time\\\":\\\"6:00\\\",\\\"seats_available\\\":\\\"2\\\",\\\"vehicle_type\\\":\\\"Car\\\",\\\"contribution\\\":\\\"Fuel share - $35 per person\\\",\\\"description\\\":\\\"Fuel share - $35 per person\\\"}\"', 'active', '2025-11-07 19:46:16', '2025-12-11 20:32:07'),
(64, 1, 3, 'A spacious Room', 'A spacious room', 50.00, '{\"lat\":34.641117209595826,\"lng\":-81.76025390625001,\"address\":\"Country Road, Union County, South Carolina, 29379, United States\"}', 'kalinga@gmail.com', '845649456', '\"{\\\"property_type\\\":\\\"Apartment\\\",\\\"room_type\\\":\\\"Private\\\",\\\"rent_amount\\\":\\\"50\\\",\\\"available_from\\\":\\\"2025-12-19\\\",\\\"furnishing\\\":\\\"Furnished\\\",\\\"preferred_gender\\\":\\\"Any\\\",\\\"description\\\":\\\"Room\\\"}\"', 'active', '2025-12-19 18:14:54', '2025-12-19 18:16:37'),
(78, 6, 5, 'A ride From Washington', 'A ride From Washington', 500.00, '{\"lat\":38.86430556828851,\"lng\":-76.66259765625,\"address\":\"Polling House Road, Harwood, Anne Arundel County, Maryland, 20776, United States\"}', 'kalingaramarao181@gmail.com', '7730020465', '\"{\\\"from_location\\\":{\\\"lat\\\":52.576349937498875,\\\"lng\\\":-420.82031250000006},\\\"to_location\\\":{\\\"lat\\\":37.06284845673307,\\\"lng\\\":-79.69482421875},\\\"date\\\":\\\"2026-01-07\\\",\\\"time\\\":\\\"12:40\\\",\\\"seats_available\\\":\\\"-15\\\",\\\"vehicle_type\\\":\\\"Car\\\",\\\"contribution\\\":\\\"dsjdf\\\",\\\"description\\\":\\\"asdfasdf\\\"}\"', 'active', '2026-01-07 18:22:42', '2026-01-07 18:23:31'),
(79, 5, 5, 'Fuel share - $35 per person', 'Fuel share - $35 per person', 100.00, '{\"lat\":19.02966504303392,\"lng\":82.19970703125001,\"address\":\"Gudapara, Jagdalpur Tahsil, Bastar, Chhattisgarh, India\"}', 'kalinga@gmail.com', '89454894', '\"{\\\"from_location\\\":{\\\"lat\\\":18.28021425390423,\\\"lng\\\":82.37548828125001},\\\"to_location\\\":{\\\"lat\\\":19.996256864384215,\\\"lng\\\":84.45739746093751},\\\"date\\\":\\\"2026-01-22\\\",\\\"time\\\":\\\"6:00\\\",\\\"seats_available\\\":\\\"3\\\",\\\"vehicle_type\\\":\\\"Car\\\",\\\"contribution\\\":\\\"Fuel share - $35 per person\\\",\\\"description\\\":\\\"Fuel share - $35 per person\\\"}\"', 'pending', '2026-01-22 18:05:00', '2026-01-22 18:05:00'),
(80, 5, 5, 'Hyderabad to Vizag', 'Car from Hydebrad to Vizag', 499.00, '{\"lat\":17.4473,\"lng\":78.4499,\"address\":\"Suprabhat Colony, Balkampet, Ward 98 Ameerpet, Greater Hyderabad Municipal Corporation Central Zone, Hyderabad, Ameerpet mandal, Hyderabad, Telangana, 500038, India\"}', 'kalingaramarao181@gmail.com', '07730020465', '\"{\\\"from_location\\\":{\\\"address\\\":\\\"Hyderabad, Bahadurpura mandal, Hyderabad, Telangana, India\\\",\\\"lat\\\":17.360589,\\\"lng\\\":78.4740613},\\\"to_location\\\":{\\\"address\\\":\\\"Visakhapatnam, Visakhapatnam (Urban), Visakhapatnam, Andhra Pradesh, 530001, India\\\",\\\"lat\\\":17.6935526,\\\"lng\\\":83.2921297},\\\"date\\\":\\\"2026-01-29\\\",\\\"time\\\":\\\"12:40\\\",\\\"seats_available\\\":\\\"2\\\",\\\"vehicle_type\\\":\\\"Car\\\",\\\"contribution\\\":\\\"No\\\",\\\"description\\\":\\\"Car from Hydebrad to Vizag\\\"}\"', 'pending', '2026-01-27 20:40:40', '2026-01-27 20:40:40'),
(81, 5, 5, 'fasdfs', 'asdfsadf', 522.00, '{\"lat\":24.11542153189112,\"lng\":82.90283203125001,\"address\":\"Dudhi, Sonbhadra, Uttar Pradesh, India\"}', 'kalingaramarao181@gmail.com', '07730020465', '\"{\\\"from_location\\\":{\\\"address\\\":\\\"Rihunta, Kinna, Pawai Tahsil, Panna, Madhya Pradesh, 488446, India\\\",\\\"lat\\\":null,\\\"lng\\\":null},\\\"to_location\\\":{\\\"address\\\":\\\"Mahulpalli, Sambalpur, Odisha, India\\\",\\\"lat\\\":null,\\\"lng\\\":null},\\\"date\\\":\\\"2026-01-29\\\",\\\"time\\\":\\\"12:40\\\",\\\"vehicle_type\\\":\\\"Car\\\",\\\"seats_available\\\":\\\"123\\\",\\\"contribution\\\":\\\"No\\\",\\\"description\\\":\\\"dfasdf\\\"}\"', 'pending', '2026-01-27 20:48:00', '2026-01-27 20:48:00'),
(82, 5, 5, 'fasdfs', 'asdfsadf', 522.00, '{\"lat\":24.11542153189112,\"lng\":82.90283203125001,\"address\":\"Dudhi, Sonbhadra, Uttar Pradesh, India\"}', 'kalingaramarao181@gmail.com', '07730020465', '\"{\\\"from_location\\\":{\\\"address\\\":\\\"Rihunta, Kinna, Pawai Tahsil, Panna, Madhya Pradesh, 488446, India\\\",\\\"lat\\\":null,\\\"lng\\\":null},\\\"to_location\\\":{\\\"address\\\":\\\"Mahulpalli, Sambalpur, Odisha, India\\\",\\\"lat\\\":null,\\\"lng\\\":null},\\\"date\\\":\\\"2026-01-29\\\",\\\"time\\\":\\\"12:40\\\",\\\"vehicle_type\\\":\\\"Car\\\",\\\"seats_available\\\":\\\"123\\\",\\\"contribution\\\":\\\"No\\\",\\\"description\\\":\\\"dfasdf\\\"}\"', 'active', '2026-01-27 20:49:13', '2026-01-29 18:40:25');

-- --------------------------------------------------------

--
-- Table structure for table `ad_images`
--

CREATE TABLE `ad_images` (
  `id` int(11) NOT NULL,
  `ad_id` int(11) NOT NULL,
  `image_url` varchar(255) NOT NULL,
  `uploaded_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `ad_images`
--

INSERT INTO `ad_images` (`id`, `ad_id`, `image_url`, `uploaded_at`) VALUES
(17, 19, 'https://files.beedatatech.com/DesiConnect/ads/ads-1760649312703.png', '2025-10-16 21:15:12'),
(18, 20, 'https://files.beedatatech.com/DesiConnect/ads/ads-1760649621605.png', '2025-10-16 21:20:21'),
(19, 21, 'https://files.beedatatech.com/DesiConnect/ads/ads-1760651307847.png', '2025-10-16 21:48:28'),
(23, 25, 'https://files.beedatatech.com/DesiConnect/ads/ads-1761664104996.jpeg', '2025-10-28 15:08:25'),
(24, 26, 'https://files.beedatatech.com/DesiConnect/ads/ads-1761664177850.png', '2025-10-28 15:09:37'),
(27, 29, 'https://files.beedatatech.com/DesiConnect/ads/ads-1761666384917.png', '2025-10-28 15:46:24'),
(28, 30, 'https://files.beedatatech.com/DesiConnect/ads/ads-1761666403800.png', '2025-10-28 15:46:43'),
(29, 31, 'https://files.beedatatech.com/DesiConnect/ads/ads-1761666441294.png', '2025-10-28 15:47:21'),
(36, 42, 'https://files.beedatatech.com/DesiConnect/ads/ads-1761668492865.png', '2025-10-28 16:21:32'),
(37, 43, 'https://files.beedatatech.com/DesiConnect/ads/ads-1761668654636.png', '2025-10-28 16:24:14'),
(38, 44, 'https://files.beedatatech.com/DesiConnect/ads/ads-1761668776996.png', '2025-10-28 16:26:17'),
(39, 45, 'https://files.beedatatech.com/DesiConnect/ads/ads-1761668815966.png', '2025-10-28 16:26:56'),
(40, 46, 'https://files.beedatatech.com/DesiConnect/ads/ads-1761668860650.png', '2025-10-28 16:27:40'),
(41, 47, 'https://files.beedatatech.com/DesiConnect/ads/ads-1761672965957.png', '2025-10-28 17:36:06'),
(42, 48, 'https://files.beedatatech.com/DesiConnect/ads/ads-1761683591175.jpg', '2025-10-28 20:33:11'),
(43, 49, 'https://files.beedatatech.com/DesiConnect/ads/ads-1761684183830.jpg', '2025-10-28 20:43:03'),
(44, 49, 'https://files.beedatatech.com/DesiConnect/ads/ads-1761684183830.jpg', '2025-10-28 20:43:03'),
(45, 49, 'https://files.beedatatech.com/DesiConnect/ads/ads-1761684183831.avif', '2025-10-28 20:43:03'),
(46, 50, 'https://files.beedatatech.com/DesiConnect/ads/ads-1761771647676.jpg', '2025-10-29 21:00:47'),
(47, 50, 'https://files.beedatatech.com/DesiConnect/ads/ads-1761771647702.jpg', '2025-10-29 21:00:47'),
(48, 51, 'https://files.beedatatech.com/DesiConnect/ads/ads-1761920993179.jpg', '2025-10-31 14:29:53'),
(49, 51, 'https://files.beedatatech.com/DesiConnect/ads/ads-1761920993181.jpg', '2025-10-31 14:29:53'),
(50, 52, 'https://files.beedatatech.com/DesiConnect/ads/ads-1761936610181.jpg', '2025-10-31 18:50:10'),
(51, 56, 'https://files.beedatatech.com/DesiConnect/ads/ads-1762536788563.jpg', '2025-11-07 17:33:08'),
(66, 56, 'https://files.beedatatech.com/DesiConnect/ads/ads-1762536788612.jpg', '2025-11-07 17:50:06'),
(68, 58, 'https://files.beedatatech.com/DesiConnect/ads/ads-1762536788638.jpg', '2025-11-07 17:50:06'),
(69, 59, 'https://files.beedatatech.com/DesiConnect/ads/ads-1762536788652.jpg', '2025-11-07 17:50:06'),
(70, 60, 'https://files.beedatatech.com/DesiConnect/ads/ads-1762536788663.jpg', '2025-11-07 17:50:06'),
(71, 61, 'https://files.beedatatech.com/DesiConnect/ads/ads-1762536788675.jpg', '2025-11-07 17:50:06'),
(72, 62, 'https://files.beedatatech.com/DesiConnect/ads/ads-1762544776427.webp', '2025-11-07 19:46:16'),
(73, 64, 'https://files.beedatatech.com/DesiConnect/ads/ads-1766168094663.png', '2025-12-19 18:14:54'),
(92, 78, 'https://files.beedatatech.com/DesiConnect/ads/ads-1767810153388.jpg', '2026-01-07 18:22:42'),
(93, 79, 'https://files.beedatatech.com/DesiConnect/ads/ads-1769105090866.jpg', '2026-01-22 18:05:00'),
(94, 80, 'https://files.beedatatech.com/DesiConnect/ads/ads-1769546428373.jpg', '2026-01-27 20:40:41'),
(95, 81, 'https://files.beedatatech.com/DesiConnect/ads/ads-1769546870829.png', '2026-01-27 20:48:00'),
(96, 82, 'https://files.beedatatech.com/DesiConnect/ads/ads-1769546942419.png', '2026-01-27 20:49:13');

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` int(11) NOT NULL,
  `category_name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `icon` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `category_name`, `description`, `icon`, `created_at`) VALUES
(1, 'Jobs', 'Find or post jobs', 'FaBriefcase', '2025-10-07 17:43:34'),
(2, 'Cars', 'Buy or sell cars', 'FaCarAlt', '2025-10-07 17:43:34'),
(3, 'Rooms', 'Find or post room rentals', 'FaHome', '2025-10-07 17:43:34'),
(4, 'Moving Sale', 'Sell or buy used items', NULL, '2025-10-07 17:43:34'),
(5, 'Carpool', 'Find carpool partners', 'FaCarAlt', '2025-10-07 17:43:34'),
(6, 'Travel Companion', 'Find travel buddies', 'FaPlane', '2025-10-07 17:43:34'),
(8, 'Electronics', 'Latest electronic gadgets', 'FaUserFriends', '2025-10-14 21:32:38');

-- --------------------------------------------------------

--
-- Table structure for table `category_fields`
--

CREATE TABLE `category_fields` (
  `id` int(11) NOT NULL,
  `category_id` int(11) DEFAULT NULL,
  `field_name` varchar(100) DEFAULT NULL,
  `label` varchar(100) DEFAULT NULL,
  `input_type` enum('text','number','select','checkbox','radio','date','textarea','location') DEFAULT NULL,
  `options` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`options`)),
  `required` tinyint(1) DEFAULT 0,
  `placeholder` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `category_fields`
--

INSERT INTO `category_fields` (`id`, `category_id`, `field_name`, `label`, `input_type`, `options`, `required`, `placeholder`) VALUES
(1, 1, 'job_title', 'Job Title', 'text', NULL, 1, 'Enter job title'),
(2, 1, 'company_name', 'Company Name', 'text', NULL, 1, 'Enter company name'),
(3, 1, 'job_type', 'Job Type', 'select', '[\"Full-time\",\"Part-time\",\"Internship\",\"Remote\",\"Contract\"]', 1, NULL),
(4, 1, 'experience_level', 'Experience Level', 'select', '[\"Fresher\",\"Mid-Level\",\"Senior\"]', 1, NULL),
(5, 1, 'salary_range', 'Salary Range', 'text', NULL, 0, 'e.g. ₹20,000 - ₹40,000'),
(6, 1, 'location', 'Job Location', 'location', NULL, 1, 'Enter city or area'),
(7, 1, 'skills_required', 'Skills Required', 'textarea', NULL, 1, 'List key skills required'),
(8, 1, 'description', 'Job Description', 'textarea', NULL, 1, 'Describe job responsibilities'),
(9, 2, 'brand', 'Car Brand', 'select', '[\"Maruti\",\"Hyundai\",\"Honda\",\"Toyota\",\"Tata\",\"Mahindra\",\"Kia\",\"BMW\",\"Audi\"]', 1, NULL),
(10, 2, 'model', 'Car Model', 'text', NULL, 1, 'Enter model name'),
(11, 2, 'year', 'Manufacture Year', 'number', NULL, 1, 'e.g. 2020'),
(12, 2, 'fuel_type', 'Fuel Type', 'select', '[\"Petrol\",\"Diesel\",\"Electric\",\"CNG\"]', 1, NULL),
(13, 2, 'transmission', 'Transmission', 'select', '[\"Manual\",\"Automatic\"]', 1, NULL),
(14, 2, 'mileage', 'Mileage (km)', 'number', NULL, 0, 'e.g. 20000'),
(15, 2, 'condition', 'Condition', 'select', '[\"New\",\"Used\",\"Excellent\",\"Good\"]', 0, NULL),
(16, 2, 'description', 'Description', 'textarea', NULL, 0, 'Describe the car condition'),
(17, 3, 'property_type', 'Property Type', 'select', '[\"Apartment\",\"Villa\",\"PG\",\"Flat\",\"Independent Room\"]', 1, NULL),
(18, 3, 'room_type', 'Room Type', 'select', '[\"Private\",\"Shared\"]', 1, NULL),
(19, 3, 'rent_amount', 'Rent Amount ($)', 'number', NULL, 1, 'Enter monthly rent'),
(20, 3, 'available_from', 'Available From', 'date', NULL, 1, NULL),
(21, 3, 'furnishing', 'Furnishing', 'select', '[\"Furnished\",\"Semi-Furnished\",\"Unfurnished\"]', 0, NULL),
(22, 3, 'amenities', 'Amenities', 'checkbox', '[\"WiFi\",\"Parking\",\"Laundry\",\"Kitchen\",\"AC\",\"TV\"]', 0, NULL),
(23, 3, 'preferred_gender', 'Preferred Gender', 'select', '[\"Any\",\"Male\",\"Female\"]', 0, NULL),
(24, 3, 'description', 'Description', 'textarea', NULL, 0, 'Describe property and facilities'),
(25, 4, 'item_name', 'Item Name', 'text', NULL, 1, 'Enter item name'),
(26, 4, 'item_category', 'Item Category', 'select', '[\"Furniture\",\"Electronics\",\"Kitchenware\",\"Books\",\"Clothing\",\"Others\"]', 1, NULL),
(27, 4, 'condition', 'Condition', 'select', '[\"New\",\"Used\",\"Like New\",\"Good\"]', 1, NULL),
(28, 4, 'price', 'Price (₹)', 'number', NULL, 1, 'Enter price'),
(29, 4, 'negotiable', 'Negotiable', 'select', '[\"Yes\",\"No\"]', 0, NULL),
(30, 4, 'pickup_location', 'Pickup Location', 'location', NULL, 1, 'Enter city or area'),
(31, 4, 'description', 'Description', 'textarea', NULL, 0, 'Describe the item'),
(32, 5, 'from_location', 'From', 'location', NULL, 1, 'Start location'),
(33, 5, 'to_location', 'To', 'location', NULL, 1, 'Destination'),
(34, 5, 'date', 'Travel Date', 'date', NULL, 1, NULL),
(35, 5, 'time', 'Travel Time', 'text', NULL, 1, 'e.g. 9:00 AM'),
(36, 5, 'seats_available', 'Seats Available', 'number', NULL, 1, 'e.g. 3'),
(37, 5, 'vehicle_type', 'Vehicle Type', 'select', '[\"Car\",\"Bike\"]', 1, NULL),
(38, 5, 'contribution', 'Cost Contribution', 'text', NULL, 0, 'e.g. ₹100 per person'),
(39, 5, 'description', 'Description', 'textarea', NULL, 0, 'Any additional details'),
(40, 6, 'from_location', 'From', 'location', NULL, 1, 'Enter departure city'),
(41, 6, 'to_location', 'To', 'location', NULL, 1, 'Enter destination city'),
(42, 6, 'travel_date', 'Travel Date', 'date', NULL, 1, NULL),
(43, 6, 'travel_mode', 'Travel Mode', 'select', '[\"Flight\",\"Train\",\"Bus\",\"Car\"]', 1, NULL),
(44, 6, 'gender_preference', 'Companion Gender Preference', 'select', '[\"Any\",\"Male\",\"Female\"]', 0, NULL),
(45, 6, 'interests', 'Interests', 'textarea', NULL, 0, 'Mention hobbies or interests'),
(46, 6, 'description', 'Description', 'textarea', NULL, 0, 'Brief about your trip or plans'),
(47, 8, 'product_name', 'Product Name', 'text', NULL, 1, 'Enter product name'),
(48, 8, 'brand', 'Brand', 'text', NULL, 0, 'e.g. Apple, Samsung'),
(49, 8, 'category', 'Category', 'select', '[\"Mobile\",\"Laptop\",\"Tablet\",\"TV\",\"Headphones\",\"Camera\",\"Others\"]', 1, NULL),
(50, 8, 'condition', 'Condition', 'select', '[\"New\",\"Used\",\"Refurbished\"]', 1, NULL),
(51, 8, 'price', 'Price (₹)', 'number', NULL, 1, 'Enter selling price'),
(52, 8, 'warranty', 'Warranty Available', 'select', '[\"Yes\",\"No\"]', 0, NULL),
(53, 8, 'description', 'Description', 'textarea', NULL, 0, 'Mention specifications and condition');

-- --------------------------------------------------------

--
-- Table structure for table `favorites`
--

CREATE TABLE `favorites` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `ad_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `messages`
--

CREATE TABLE `messages` (
  `id` int(11) NOT NULL,
  `sender_id` int(11) NOT NULL,
  `receiver_id` int(11) NOT NULL,
  `ad_id` int(11) DEFAULT NULL,
  `message_text` text NOT NULL,
  `sent_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `is_read` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `messages`
--

INSERT INTO `messages` (`id`, `sender_id`, `receiver_id`, `ad_id`, `message_text`, `sent_at`, `is_read`) VALUES
(15, 1, 5, 62, 'Hey Ramarao! I saw your carpool post from Downtown to Tech Park tomorrow morning. Is there still a seat available?', '2025-11-11 20:31:30', 1),
(16, 5, 1, 62, 'Hi Sudheer 👋 Yes, I have one seat left. Planning to leave around 8:15 AM from Main Street.', '2025-11-11 20:32:01', 0),
(17, 1, 5, 62, 'Perfect! I stay near City Mall, can you pick me up from there?', '2025-11-11 20:34:09', 1),
(18, 5, 1, 62, 'Sure, that’s on the way 👍 I can stop there at 8:20 AM.', '2025-11-11 20:35:52', 0),
(19, 1, 5, 62, 'Great! What’s the contribution for fuel?', '2025-11-11 20:36:08', 1),
(20, 5, 1, 62, 'Just ₹80 per person one way. You can pay by UPI after the ride.', '2025-11-11 20:36:22', 0),
(21, 1, 5, 62, 'Sounds good! How long does it usually take to reach Tech Park?', '2025-11-11 20:36:38', 1),
(22, 5, 1, 62, 'Usually about 25–30 minutes depending on traffic.', '2025-11-11 20:36:51', 0),
(23, 1, 5, 62, 'Cool. I’ll be ready by 8:15 then. Thanks for the ride, bro! 🚗💨', '2025-11-11 20:37:10', 1),
(24, 5, 1, 62, 'No problem! See you tomorrow morning 👍', '2025-11-11 20:37:20', 0),
(31, 1, 5, 62, 'HI', '2025-11-11 21:25:08', 1),
(32, 1, 5, 62, 'Hi', '2025-11-25 17:44:26', 1),
(33, 5, 1, 62, 'Hi', '2025-11-25 18:15:41', 0),
(34, 5, 1, 62, 'Hi', '2025-11-25 18:30:52', 0),
(35, 5, 1, 62, 'Hii', '2025-11-25 18:43:26', 0),
(36, 5, 1, 62, 'Hi', '2025-11-25 18:45:00', 0),
(37, 5, 1, 62, 'Hi', '2025-11-25 18:45:54', 0),
(38, 1, 5, 62, 'Hi', '2025-11-25 18:53:27', 1),
(39, 5, 1, 50, 'hii', '2025-12-08 17:54:58', 1),
(40, 5, 5, 62, 'Hi', '2025-12-08 18:16:29', 1),
(41, 5, 5, 62, 'You Have to add Photo Clearly', '2025-12-11 20:17:54', 1),
(42, 5, 5, 62, 'You have successfully selected Ad You can post now', '2025-12-11 20:31:07', 0),
(43, 5, 5, 62, 'asdfasdfadf', '2025-12-11 20:32:07', 0),
(44, 5, 1, 1, 'You have to add Image to this ad, please upload image and continue your services.', '2025-12-11 20:38:11', 1),
(45, 5, 1, 1, 'Your ad is under review. Some required documents are still pending. Please upload the missing documents or provide the necessary updates mentioned below.', '2025-12-12 14:49:21', 1),
(46, 5, 1, 1, 'Your ad is under review. Some required documents are still pending. Please upload the missing documents or provide the necessary updates mentioned below.', '2025-12-12 15:07:20', 0),
(47, 5, 1, 52, 'Hi Ram', '2025-12-19 18:11:03', 1),
(48, 5, 1, 64, 'We have successfully approved your ad. It is now published.', '2025-12-19 18:16:37', 0),
(49, 5, 1, 26, 'We have successfully approved your ad. It is now published.', '2026-01-06 14:40:59', 0),
(50, 5, 1, 25, 'We have successfully approved your ad. It is now published.', '2026-01-06 14:41:55', 0),
(51, 5, 1, 21, 'We have successfully approved your ad. It is now published.', '2026-01-06 14:42:37', 0),
(52, 5, 5, NULL, 'We have successfully approved your ad. It is now published.', '2026-01-06 14:44:15', 0),
(53, 5, 1, NULL, 'We have successfully approved your ad. It is now published.', '2026-01-06 14:44:40', 0),
(54, 5, 1, 20, 'We have successfully approved your ad. It is now published.', '2026-01-06 14:44:52', 0),
(55, 5, 1, 1, 'We have successfully approved your ad. It is now published.', '2026-01-07 17:43:37', 0),
(56, 6, 5, 62, 'Hii', '2026-01-07 18:19:02', 1),
(57, 5, 6, 78, 'We have successfully approved your ad. It is now published.', '2026-01-07 18:23:31', 1),
(58, 5, 5, 82, 'We have successfully approved your ad. It is now published.', '2026-01-29 18:40:25', 1);

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `redirect_url` varchar(255) DEFAULT NULL,
  `entity_type` varchar(50) DEFAULT NULL,
  `entity_id` int(11) DEFAULT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `user_id`, `title`, `message`, `redirect_url`, `entity_type`, `entity_id`, `is_read`, `created_at`) VALUES
(5, 5, 'New Message Received', 'Someone sent you a message: \"Hi...\"', '/ads/62', 'chat', 62, 1, '2025-11-25 17:44:26'),
(20, 1, 'New Message Received', 'Someone sent you a message: \"Hi...\"', '/ads/62', 'chat', 62, 1, '2025-11-25 18:15:41'),
(31, 1, 'New Message Received', 'Someone sent you a message: \"Hi...\"', '/ads/62', 'chat', 62, 1, '2025-11-25 18:30:52'),
(42, 1, 'New Message Received', 'Someone sent you a message: \"Hii...\"', '/ads/62', 'chat', 62, 1, '2025-11-25 18:43:26'),
(43, 1, 'New Message Received', 'Someone sent you a message: \"Hi...\"', '/ads/62', 'chat', 62, 1, '2025-11-25 18:45:00'),
(44, 1, 'New Message Received', 'Someone sent you a message: \"Hi...\"', '/ads/62', 'chat', 62, 1, '2025-11-25 18:45:54'),
(45, 5, 'New Message Received', 'Someone sent you a message: \"Hi...\"', '/ads/62', 'chat', 62, 1, '2025-11-25 18:53:27'),
(46, 1, 'New Message Received', 'Someone sent you a message: \"hii...\"', '/ads/50', 'chat', 50, 1, '2025-12-08 17:54:58'),
(47, 5, 'New Message Received', 'Someone sent you a message: \"Hi...\"', '/ads/62', 'chat', 62, 1, '2025-12-08 18:16:29'),
(48, 5, 'New Message Received', 'Someone sent you a message: \"You Have to add Photo Clearly...\"', '/ads/62', 'chat', 62, 1, '2025-12-11 20:17:54'),
(49, 5, 'New Message Received', 'Someone sent you a message: \"You have successfully selected Ad You ca...\"', '/ads/62', 'chat', 62, 1, '2025-12-11 20:31:07'),
(50, 5, 'New Message Received', 'Someone sent you a message: \"asdfasdfadf...\"', '/ads/62', 'chat', 62, 1, '2025-12-11 20:32:07'),
(51, 5, 'Ad Status Updated', 'Your listing status has been updated to \"active\".', '/ads/62', 'ad', 62, 1, '2025-12-11 20:32:07'),
(52, 1, 'New Message Received', 'Someone sent you a message: \"You have to add Image to this ad, please...\"', '/ads/1', 'chat', 1, 1, '2025-12-11 20:38:11'),
(53, 1, 'Ad Status Updated', 'Your listing status has been updated to \"pending\".', '/ads/1', 'ad', 1, 1, '2025-12-11 20:38:11'),
(54, 1, 'New Message Received', 'Someone sent you a message: \"Your ad is under review. Some required d...\"', '/ads/1', 'chat', 1, 1, '2025-12-12 14:49:21'),
(55, 1, 'Ad Status Updated', 'Your listing status has been updated to \"pending\".', '/ads/1', 'ad', 1, 1, '2025-12-12 14:49:21'),
(56, 1, 'New Message Received', 'Someone sent you a message: \"Your ad is under review. Some required d...\"', '/ads/1', 'chat', 1, 1, '2025-12-12 15:07:20'),
(57, 1, 'Ad Status Updated', 'Your listing status has been updated to \"pending\".', '/ads/1', 'ad', 1, 1, '2025-12-12 15:07:20'),
(58, 1, 'New Message Received', 'Someone sent you a message: \"Hi Ram...\"', '/ads/52', 'chat', 52, 1, '2025-12-19 18:11:03'),
(59, 1, 'Ad Created Successfully, Pending Approval', 'Your listing is now created. Please wait for approval, Admin will review your ad.', '/ad-details/64', 'ad', 64, 1, '2025-12-19 18:14:54'),
(60, 1, 'New Message Received', 'Someone sent you a message: \"We have successfully approved your ad. I...\"', '/ads/64', 'chat', 64, 1, '2025-12-19 18:16:37'),
(61, 1, 'Ad Status Updated', 'Your listing status has been updated to \"active\".', '/ads/64', 'ad', 64, 1, '2025-12-19 18:16:37'),
(62, 1, 'Ad Created Successfully, Pending Approval', 'Your listing is now created. Please wait for approval, Admin will review your ad.', '/ad-details/65', 'ad', 65, 0, '2025-12-22 18:47:05'),
(63, 1, 'Ad Created Successfully, Pending Approval', 'Your listing is now created. Please wait for approval, Admin will review your ad.', '/ad-details/66', 'ad', 66, 1, '2025-12-22 18:53:11'),
(64, 1, 'Ad Created Successfully, Pending Approval', 'Your listing is now created. Please wait for approval, Admin will review your ad.', '/ad-details/67', 'ad', 67, 0, '2025-12-22 20:20:10'),
(65, 1, 'Ad Created Successfully, Pending Approval', 'Your listing is now created. Please wait for approval, Admin will review your ad.', '/ad-details/68', 'ad', 68, 0, '2025-12-22 20:20:39'),
(66, 1, 'Ad Created Successfully, Pending Approval', 'Your listing is now created. Please wait for approval, Admin will review your ad.', '/ad-details/69', 'ad', 69, 1, '2025-12-22 20:21:03'),
(67, 1, 'Ad Created Successfully, Pending Approval', 'Your listing is now created. Please wait for approval, Admin will review your ad.', '/ad-details/70', 'ad', 70, 1, '2025-12-22 20:21:21'),
(68, 1, 'Ad Created Successfully, Pending Approval', 'Your listing is now created. Please wait for approval, Admin will review your ad.', '/ad-details/71', 'ad', 71, 1, '2025-12-22 20:22:57'),
(69, 5, 'Ad Created Successfully, Pending Approval', 'Your listing is now created. Please wait for approval, Admin will review your ad.', '/ad-details/72', 'ad', 72, 1, '2026-01-06 14:38:12'),
(70, 1, 'New Message Received', 'Someone sent you a message: \"We have successfully approved your ad. I...\"', '/ads/26', 'chat', 26, 0, '2026-01-06 14:40:59'),
(71, 1, 'Ad Status Updated', 'Your listing status has been updated to \"active\".', '/ads/26', 'ad', 26, 0, '2026-01-06 14:40:59'),
(72, 1, 'New Message Received', 'Someone sent you a message: \"We have successfully approved your ad. I...\"', '/ads/25', 'chat', 25, 0, '2026-01-06 14:41:55'),
(73, 1, 'Ad Status Updated', 'Your listing status has been updated to \"active\".', '/ads/25', 'ad', 25, 0, '2026-01-06 14:41:55'),
(74, 1, 'New Message Received', 'Someone sent you a message: \"We have successfully approved your ad. I...\"', '/ads/21', 'chat', 21, 0, '2026-01-06 14:42:37'),
(75, 1, 'Ad Status Updated', 'Your listing status has been updated to \"active\".', '/ads/21', 'ad', 21, 0, '2026-01-06 14:42:37'),
(76, 5, 'New Message Received', 'Someone sent you a message: \"We have successfully approved your ad. I...\"', '/ads/72', 'chat', 72, 1, '2026-01-06 14:44:15'),
(77, 5, 'Ad Status Updated', 'Your listing status has been updated to \"active\".', '/ads/72', 'ad', 72, 1, '2026-01-06 14:44:15'),
(78, 1, 'New Message Received', 'Someone sent you a message: \"We have successfully approved your ad. I...\"', '/ads/71', 'chat', 71, 0, '2026-01-06 14:44:40'),
(79, 1, 'Ad Status Updated', 'Your listing status has been updated to \"active\".', '/ads/71', 'ad', 71, 0, '2026-01-06 14:44:40'),
(80, 1, 'New Message Received', 'Someone sent you a message: \"We have successfully approved your ad. I...\"', '/ads/20', 'chat', 20, 0, '2026-01-06 14:44:52'),
(81, 1, 'Ad Status Updated', 'Your listing status has been updated to \"active\".', '/ads/20', 'ad', 20, 0, '2026-01-06 14:44:52'),
(82, 5, 'Ad Created Successfully, Pending Approval', 'Your listing is now created. Please wait for approval, Admin will review your ad.', '/ad-details/75', 'ad', 75, 1, '2026-01-06 15:33:01'),
(83, 5, 'Ad Created Successfully, Pending Approval', 'Your listing is now created. Please wait for approval, Admin will review your ad.', '/ad-details/76', 'ad', 76, 1, '2026-01-06 15:33:54'),
(84, 5, 'Ad Created Successfully, Pending Approval', 'Your listing is now created. Please wait for approval, Admin will review your ad.', '/ad-details/77', 'ad', 77, 1, '2026-01-06 15:38:48'),
(85, 1, 'New Message Received', 'Someone sent you a message: \"We have successfully approved your ad. I...\"', '/ads/1', 'chat', 1, 0, '2026-01-07 17:43:38'),
(86, 1, 'Ad Status Updated', 'Your listing status has been updated to \"active\".', '/ads/1', 'ad', 1, 0, '2026-01-07 17:43:38'),
(87, 5, 'New Message Received', 'Someone sent you a message: \"Hii...\"', '/ads/62', 'chat', 62, 1, '2026-01-07 18:19:02'),
(88, 6, 'Ad Created Successfully, Pending Approval', 'Your listing is now created. Please wait for approval, Admin will review your ad.', '/ad-details/78', 'ad', 78, 1, '2026-01-07 18:22:42'),
(89, 6, 'New Message Received', 'Someone sent you a message: \"We have successfully approved your ad. I...\"', '/ads/78', 'chat', 78, 1, '2026-01-07 18:23:31'),
(90, 6, 'Ad Status Updated', 'Your listing status has been updated to \"active\".', '/ads/78', 'ad', 78, 1, '2026-01-07 18:23:31'),
(91, 5, 'Ad Created Successfully, Pending Approval', 'Your listing is now created. Please wait for approval, Admin will review your ad.', '/ad-details/79', 'ad', 79, 1, '2026-01-22 18:05:00'),
(92, 5, 'Ad Created Successfully, Pending Approval', 'Your listing is now created. Please wait for approval, Admin will review your ad.', '/ad-details/80', 'ad', 80, 1, '2026-01-27 20:40:41'),
(93, 5, 'Ad Created Successfully, Pending Approval', 'Your listing is now created. Please wait for approval, Admin will review your ad.', '/ad-details/81', 'ad', 81, 1, '2026-01-27 20:48:00'),
(94, 5, 'Ad Created Successfully, Pending Approval', 'Your listing is now created. Please wait for approval, Admin will review your ad.', '/ad-details/82', 'ad', 82, 1, '2026-01-27 20:49:13'),
(95, 5, 'New Message Received', 'Someone sent you a message: \"We have successfully approved your ad. I...\"', '/ads/82', 'chat', 82, 1, '2026-01-29 18:40:25'),
(96, 5, 'Ad Status Updated', 'Your listing status has been updated to \"active\".', '/ads/82', 'ad', 82, 1, '2026-01-29 18:40:25');

-- --------------------------------------------------------

--
-- Table structure for table `payments`
--

CREATE TABLE `payments` (
  `id` int(11) NOT NULL,
  `userId` varchar(100) NOT NULL,
  `transactionId` varchar(200) NOT NULL,
  `amount` int(11) NOT NULL,
  `status` enum('PENDING','SUCCESS','FAILED') DEFAULT 'PENDING',
  `provider` varchar(50) DEFAULT 'PHONEPE',
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `payments`
--

INSERT INTO `payments` (`id`, `userId`, `transactionId`, `amount`, `status`, `provider`, `createdAt`) VALUES
(1, '4', 'TXN1770303920550', 1, 'PENDING', 'PHONEPE', '2026-02-05 15:05:20'),
(2, '4', 'TXN1770303930450', 1, 'PENDING', 'PHONEPE', '2026-02-05 15:05:30'),
(3, '4', 'TXN1770303937107', 1, 'PENDING', 'PHONEPE', '2026-02-05 15:05:37'),
(4, '4', 'TXN1770303959467', 1, 'PENDING', 'PHONEPE', '2026-02-05 15:05:59'),
(5, '4', 'TXN1770305382000', 1, 'PENDING', 'PHONEPE', '2026-02-05 15:29:42'),
(6, '4', 'TXN1770305382281', 1, 'PENDING', 'PHONEPE', '2026-02-05 15:29:42'),
(7, 'USER101', 'd053c29b-158a-46a8-8d26-01dae9ebb138', 10, 'PENDING', 'PHONEPE', '2026-02-05 18:18:40'),
(8, 'USER101', '1a4818c2-25c5-4d13-97e8-5bee7c59d1db', 10, 'PENDING', 'PHONEPE', '2026-02-05 18:18:44'),
(9, 'USER101', 'db469920-73a9-4082-ac53-ef2f4b4eb93e', 10, 'PENDING', 'PHONEPE', '2026-02-05 18:18:45'),
(10, 'USER101', 'cb46c04a-33a2-4151-a618-909b373dcfdb', 10, 'PENDING', 'PHONEPE', '2026-02-05 18:19:06'),
(11, 'USER101', '8ddbe910-9f08-4c43-8059-dd22952f1deb', 10, 'PENDING', 'PHONEPE', '2026-02-05 18:19:07'),
(12, 'USER101', '1d8ed0e6-5fda-4800-8ba1-0951277efe24', 10, 'PENDING', 'PHONEPE', '2026-02-05 18:19:07'),
(13, 'USER101', 'e356cdf2-846f-4bf0-acd4-cf8d4b7276a0', 10, 'PENDING', 'PHONEPE', '2026-02-05 18:19:17'),
(14, 'USER101', '0c2ff604-b85e-4162-a650-c7035c2281c0', 10, 'PENDING', 'PHONEPE', '2026-02-05 18:19:23'),
(15, 'USER101', 'ee61913d-40bf-4a66-80b3-75dfe9747152', 10, 'PENDING', 'PHONEPE', '2026-02-05 18:19:36'),
(16, 'USER101', '08d0a905-7113-4b4c-92a6-a7d14d7b2a6c', 10, 'PENDING', 'PHONEPE', '2026-02-05 18:20:20'),
(17, 'USER101', '033d596f-3489-4342-9dfd-aef3c04cc648', 10, 'PENDING', 'PHONEPE', '2026-02-05 18:20:38'),
(18, '5', 'd09860ee-1836-413b-9e63-7155081128db', 1, 'PENDING', 'PHONEPE', '2026-02-05 18:21:08'),
(19, '5', 'f92b854c-ad11-4380-9f68-c8ca96ad94f2', 1, 'PENDING', 'PHONEPE', '2026-02-05 18:22:01');

-- --------------------------------------------------------

--
-- Table structure for table `reports`
--

CREATE TABLE `reports` (
  `id` int(11) NOT NULL,
  `reporter_id` int(11) NOT NULL,
  `ad_id` int(11) DEFAULT NULL,
  `message_id` int(11) DEFAULT NULL,
  `reason` text DEFAULT NULL,
  `status` enum('open','reviewed','resolved') DEFAULT 'open',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(120) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('user','admin') DEFAULT 'user',
  `profile_image` varchar(255) DEFAULT NULL,
  `location` varchar(100) DEFAULT NULL,
  `join_date` timestamp NOT NULL DEFAULT current_timestamp(),
  `is_verified` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `full_name`, `email`, `phone`, `password`, `role`, `profile_image`, `location`, `join_date`, `is_verified`) VALUES
(1, 'Jalluri Sudheer', 'jallurisudheer6@gmail.com', '6785551234', '$2b$10$kT5fDrvmML05SLSSgHpC/eYqB.G2Hd/HUsvyc9vVicU4ZMZwvoSt2', 'user', NULL, 'Atlanta', '2025-10-07 17:46:51', 1),
(2, 'Priya Patel', 'priya@example.com', '4705554567', 'hashed_pw2', 'user', NULL, 'Alpharetta', '2025-10-07 17:46:51', 1),
(3, 'Ravi Kumar', 'ravi@example.com', '4045557890', 'hashed_pw3', 'user', NULL, 'Duluth', '2025-10-07 17:46:51', 1),
(4, 'Admin User', 'admin@desiconnect.com', '0000000000', 'admin_pw', 'admin', NULL, 'Georgia', '2025-10-07 17:46:51', 1),
(5, 'Kalinga Ramarao', 'kalingaramarao181@gmail.com', NULL, '$2b$10$pBCROrLthuwDKHlFADxKS.V16H.W1J.EidwJl4MxtyWxg30SbDVsW', 'admin', NULL, 'Georgia', '2025-10-29 15:49:48', 0),
(6, 'Beedata Technology', 'hiringbeedatatech@gmail.com', NULL, '$2b$10$gaQJi8KI/h84prLQivq2IuQPyDZcA5.SknHS6AmESLYQ9FHNT7jk2', 'user', NULL, NULL, '2026-01-07 18:17:17', 0),
(7, 'DJKFHASDF', 'ASDFASDF', 'DFASDF', 'ASDFASF', 'user', 'ASDFASDF', 'ASDFASDF', '2026-01-29 15:57:51', 0);

-- --------------------------------------------------------

--
-- Table structure for table `wallets`
--

CREATE TABLE `wallets` (
  `id` int(11) NOT NULL,
  `userId` varchar(100) NOT NULL,
  `balance` decimal(10,2) DEFAULT 0.00,
  `updatedAt` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `wallets`
--

INSERT INTO `wallets` (`id`, `userId`, `balance`, `updatedAt`) VALUES
(1, 'USER101', 0.00, '2026-02-05 18:17:30'),
(11, '5', 0.00, '2026-02-05 18:32:27');

-- --------------------------------------------------------

--
-- Table structure for table `wallet_topups`
--

CREATE TABLE `wallet_topups` (
  `id` int(11) NOT NULL,
  `userId` varchar(100) DEFAULT NULL,
  `orderId` varchar(200) DEFAULT NULL,
  `amount` decimal(10,2) DEFAULT NULL,
  `status` enum('PENDING','SUCCESS','FAILED') DEFAULT 'PENDING',
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `wallet_transactions`
--

CREATE TABLE `wallet_transactions` (
  `id` int(11) NOT NULL,
  `userId` varchar(100) NOT NULL,
  `type` enum('CREDIT','DEBIT') NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `referenceId` varchar(200) DEFAULT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `ads`
--
ALTER TABLE `ads`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `category_id` (`category_id`);

--
-- Indexes for table `ad_images`
--
ALTER TABLE `ad_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `ad_id` (`ad_id`);

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `category_fields`
--
ALTER TABLE `category_fields`
  ADD PRIMARY KEY (`id`),
  ADD KEY `category_id` (`category_id`);

--
-- Indexes for table `favorites`
--
ALTER TABLE `favorites`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_favorite` (`user_id`,`ad_id`),
  ADD KEY `ad_id` (`ad_id`);

--
-- Indexes for table `messages`
--
ALTER TABLE `messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sender_id` (`sender_id`),
  ADD KEY `receiver_id` (`receiver_id`),
  ADD KEY `ad_id` (`ad_id`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `payments`
--
ALTER TABLE `payments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `transactionId` (`transactionId`);

--
-- Indexes for table `reports`
--
ALTER TABLE `reports`
  ADD PRIMARY KEY (`id`),
  ADD KEY `reporter_id` (`reporter_id`),
  ADD KEY `ad_id` (`ad_id`),
  ADD KEY `message_id` (`message_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `wallets`
--
ALTER TABLE `wallets`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `userId` (`userId`);

--
-- Indexes for table `wallet_topups`
--
ALTER TABLE `wallet_topups`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `orderId` (`orderId`);

--
-- Indexes for table `wallet_transactions`
--
ALTER TABLE `wallet_transactions`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `activity_logs`
--
ALTER TABLE `activity_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `ads`
--
ALTER TABLE `ads`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=83;

--
-- AUTO_INCREMENT for table `ad_images`
--
ALTER TABLE `ad_images`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=97;

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `category_fields`
--
ALTER TABLE `category_fields`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=54;

--
-- AUTO_INCREMENT for table `favorites`
--
ALTER TABLE `favorites`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `messages`
--
ALTER TABLE `messages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=59;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=97;

--
-- AUTO_INCREMENT for table `payments`
--
ALTER TABLE `payments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT for table `reports`
--
ALTER TABLE `reports`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `wallets`
--
ALTER TABLE `wallets`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT for table `wallet_topups`
--
ALTER TABLE `wallet_topups`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `wallet_transactions`
--
ALTER TABLE `wallet_transactions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD CONSTRAINT `activity_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `ads`
--
ALTER TABLE `ads`
  ADD CONSTRAINT `ads_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `ads_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `ad_images`
--
ALTER TABLE `ad_images`
  ADD CONSTRAINT `ad_images_ibfk_1` FOREIGN KEY (`ad_id`) REFERENCES `ads` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `category_fields`
--
ALTER TABLE `category_fields`
  ADD CONSTRAINT `category_fields_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`);

--
-- Constraints for table `favorites`
--
ALTER TABLE `favorites`
  ADD CONSTRAINT `favorites_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `favorites_ibfk_2` FOREIGN KEY (`ad_id`) REFERENCES `ads` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `messages`
--
ALTER TABLE `messages`
  ADD CONSTRAINT `messages_ibfk_1` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `messages_ibfk_2` FOREIGN KEY (`receiver_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `messages_ibfk_3` FOREIGN KEY (`ad_id`) REFERENCES `ads` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `reports`
--
ALTER TABLE `reports`
  ADD CONSTRAINT `reports_ibfk_1` FOREIGN KEY (`reporter_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `reports_ibfk_2` FOREIGN KEY (`ad_id`) REFERENCES `ads` (`id`),
  ADD CONSTRAINT `reports_ibfk_3` FOREIGN KEY (`message_id`) REFERENCES `messages` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
