using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Shared
{
    public class SaaSMvpContextFactory : IDesignTimeDbContextFactory<SaaSMvpContext>
    {
        public SaaSMvpContext CreateDbContext(string[] args)
        {
            var optionsBuilder = new DbContextOptionsBuilder<SaaSMvpContext>();
            optionsBuilder.UseSqlServer(DemoStartup.CheckSqlServer(Environment.GetEnvironmentVariable("ConnectionStrings__DefaultConnection")
                ?? throw new InvalidOperationException("Set ConnectionStrings__DefaultConnection for SQL Server design time.")));
            return new SaaSMvpContext(optionsBuilder.Options);
        }
    }
}