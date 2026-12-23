using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using ProjectService;
using Shared;
using Shared.Services; //add (matches error namespace)
using System.Text;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

// CORS (match your frontend dev origins)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins(
                "http://localhost:5173",
                "http://localhost:3000"
            )
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

// EF Core
var localDemo = builder.Configuration["DemoSqlite"] == "1";
var connection = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("Set ConnectionStrings__DefaultConnection. See README.md.");
if (!localDemo) DemoStartup.CheckSqlServer(connection);
if (builder.Environment.IsDevelopment() && builder.Configuration["DemoLocalKey"] == "1")
    builder.Configuration["Jwt:Key"] = DemoStartup.LocalKey();
if (string.IsNullOrWhiteSpace(builder.Configuration["Jwt:Key"]))
    throw new InvalidOperationException("Set Jwt__Key. See README.md.");
builder.Services.AddDbContext<SaaSMvpContext>(options =>
{
    if (localDemo) options.UseSqlite(connection);
    else options.UseSqlServer(connection);
});

// JWT Auth (mirror AuthService)
var jwt = builder.Configuration.GetSection("Jwt");
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true, ValidIssuer = jwt["Issuer"],
        ValidateAudience = true, ValidAudience = jwt["Audience"],
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(jwt["Key"]!)
        ),
        ValidateLifetime = true,
        ClockSkew = TimeSpan.FromSeconds(30)
    };
});


builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        Description = "Paste the JWT token only (without the Bearer prefix)."
    });
    options.OperationFilter<SwaggerBearerOperationFilter>();
});

// ---- Tenant DI (fixes the 500) ----
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ITenantContext, TenantContext>(); //class lives in Shared.Services

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<SaaSMvpContext>();
    // AuthService is the sole schema owner. A parallel F5 launch can start us first.
    using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(75));
    try
    {
        while (true)
        {
            try
            {
                if (await db.Roles.AnyAsync(r => r.Name == "Owner", timeout.Token)) break;
            }
            catch (System.Data.Common.DbException) when (!timeout.IsCancellationRequested)
            {
                // Database or role table may still be under construction.
            }
            await Task.Delay(1000, timeout.Token);
        }
    }
    catch (OperationCanceledException) when (timeout.IsCancellationRequested)
    {
        throw new InvalidOperationException("Database not ready. Check AuthService startup and matching database settings.");
    }
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowFrontend");
app.UseAuthentication();  // IMPORTANT
app.UseAuthorization();

app.MapControllers();
app.Run();
