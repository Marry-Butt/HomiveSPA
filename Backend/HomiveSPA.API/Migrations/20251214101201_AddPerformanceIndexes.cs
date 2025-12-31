using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HomiveSPA.API.Migrations
{
    /// <inheritdoc />
    public partial class AddPerformanceIndexes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateIndex(
                name: "IX_Properties_City",
                table: "Properties",
                column: "City");

            migrationBuilder.CreateIndex(
                name: "IX_Properties_City_Type",
                table: "Properties",
                columns: new[] { "City", "Type" });

            migrationBuilder.CreateIndex(
                name: "IX_Properties_CreatedDate",
                table: "Properties",
                column: "CreatedDate");

            migrationBuilder.CreateIndex(
                name: "IX_Properties_Price",
                table: "Properties",
                column: "Price");

            migrationBuilder.CreateIndex(
                name: "IX_Properties_Price_Type",
                table: "Properties",
                columns: new[] { "Price", "Type" });

            migrationBuilder.CreateIndex(
                name: "IX_Properties_Type",
                table: "Properties",
                column: "Type");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Properties_City",
                table: "Properties");

            migrationBuilder.DropIndex(
                name: "IX_Properties_City_Type",
                table: "Properties");

            migrationBuilder.DropIndex(
                name: "IX_Properties_CreatedDate",
                table: "Properties");

            migrationBuilder.DropIndex(
                name: "IX_Properties_Price",
                table: "Properties");

            migrationBuilder.DropIndex(
                name: "IX_Properties_Price_Type",
                table: "Properties");

            migrationBuilder.DropIndex(
                name: "IX_Properties_Type",
                table: "Properties");
        }
    }
}
