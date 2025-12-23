using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StockAPI.Data;
using StockAPI.DTOs;
using StockAPI.Entities;

namespace StockAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SearchContoller :ControllerBase
    {
        private readonly AppDbContext _context;

        public SearchContoller(AppDbContext context)
        {
            _context = context;
        }


        //ProductSearch

        [HttpGet("ProductSearch")]
        public async Task<ActionResult<IEnumerable<object>>> ProductSearch(string name)
        {
            // Try parse the name for numeric fields
            int parsedId = 0;
            int.TryParse(name, out parsedId);

            decimal parsedPrice = 0;
            decimal.TryParse(name, out parsedPrice);

            int parsedQuantity = 0;
            int.TryParse(name, out parsedQuantity);

            var products = await _context.Products
                .Include(p => p.Category)
                .Where(p =>
                    p.ProductName.Contains(name) ||           // search by product name
                    p.ProductId == parsedId ||                // search by product ID
                    p.Price == parsedPrice ||                  // search by price
                    p.QuantityInStock == parsedQuantity ||    // search by quantity
                    p.Category.CategoryName.Contains(name)    // search by category name
                )
                .Select(p => new
                {
                    p.ProductId,
                    p.ProductName,
                    p.Price,
                    p.QuantityInStock,
                    Category = new { p.Category.CategoryName }
                })
                .ToListAsync();

            return Ok(products);
        }


        //CategorySearch 

        [HttpGet("CategorySearch")]
        public async Task<ActionResult<IEnumerable<object>>> CategorySearch(string name)
        {
            // Try to parse name to integer for CategoryId search
            int parsedId = 0;
            int.TryParse(name, out parsedId);

            var categories = await _context.Categories
                .Where(p => p.CategoryName.Contains(name) || p.CategoryId == parsedId)
                .Select(p => new
                {
                    p.CategoryId,
                    p.CategoryName
                })
                .ToListAsync();

            return Ok(categories);
        }



        //sale Search
        [HttpGet("SaleSearch")]
        public async Task<ActionResult<IEnumerable<object>>> SaleSearch(string name)
        {
            // Try to parse search string into different types
            int parsedId = 0;
            int.TryParse(name, out parsedId);

            int parsedQuantity = 0;
            int.TryParse(name, out parsedQuantity);

            decimal parsedUnitPrice = 0;
            decimal.TryParse(name, out parsedUnitPrice);

            DateTime parsedDate;
            bool isDate = DateTime.TryParse(name, out parsedDate);

            var sales = await _context.Sales
                .Include(s => s.Product)
                .Where(s =>
                    s.Product.ProductName.Contains(name) ||         // search by product name
                    s.SaleId == parsedId ||                         // search by SaleId
                    s.Quantity == parsedQuantity ||                 // search by Quantity
                    s.UnitPrice == parsedUnitPrice ||               // search by UnitPrice
                    (isDate && s.SaleDate.Date == parsedDate.Date) // search by SaleDate
                )
                .Select(s => new
                {
                    s.SaleId,
                    ProductName = s.Product.ProductName,
                    s.SaleDate,
                    s.Quantity,
                    s.UnitPrice,
                    s.Total,
                })
                .ToListAsync();

            return Ok(sales);
        }


        //Purchase  Search
        [HttpGet("PurchaseSearch")]
        public async Task<ActionResult<IEnumerable<object>>> PurchaseSearch(string name)
        {
            // Try to parse search string into different types
            int parsedId = 0;
            int.TryParse(name, out parsedId);

            int parsedQuantity = 0;
            int.TryParse(name, out parsedQuantity);

            decimal parsedUnitPrice = 0;
            decimal.TryParse(name, out parsedUnitPrice);

            DateTime parsedDate;
            bool isDate = DateTime.TryParse(name, out parsedDate);

            var purchases = await _context.Purchases
                .Include(p => p.Product)
                .Include(p => p.Supplier)
                .Where(p =>
                    p.Product.ProductName.Contains(name) ||                      // Search by product name
                    p.Supplier.SupplierName.Contains(name) ||                   // Search by supplier name
                    p.PurchaseId == parsedId ||                                 // Search by ID
                    p.Quantity == parsedQuantity ||                             // Search by quantity
                    p.UnitPrice == parsedUnitPrice ||                           // Search by unit price
                    (isDate && p.PurchaseDate.Date == parsedDate.Date)          // Search by purchase date
                )
                .Select(p => new
                {
                    p.PurchaseId,
                    ProductName = p.Product.ProductName,
                    SupplierName = p.Supplier.SupplierName,
                    PurchaseDate = p.PurchaseDate,
                    p.Quantity,
                    p.UnitPrice,
                    p.Total
                })
                .ToListAsync();

            return Ok(purchases);
        }


        //Purchase  Search
        [HttpGet("SupplierSearch")]
        public async Task<ActionResult<IEnumerable<object>>> SupplierSearch(string name)
        {
            // Parse potential numeric values
            int parsedId = 0;
            long parsedContact = 0;

            int.TryParse(name, out parsedId);
            long.TryParse(name, out parsedContact);

            var suppliers = await _context.Suppliers
                .Where(p =>
                    p.SupplierName.Contains(name) ||              // Match by name
                    p.SupplierId == parsedId ||                   // Match by ID (if numeric)
                    p.Email.Contains(name)                        // Match by email
                )
                .Select(p => new
                {
                    p.SupplierId,
                    p.SupplierName,
                    p.Contact,
                    p.Email
                })
                .ToListAsync();

            return Ok(suppliers);
        }




    }
}
