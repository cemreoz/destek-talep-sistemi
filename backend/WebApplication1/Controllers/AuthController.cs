using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using WebApplication1.Data;
using WebApplication1.DTOs;
using WebApplication1.Models;

namespace WebApplication1.Controllers
{
    [ApiController]
    [Route("api/auth")]
    public class AuthController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly RoleManager<IdentityRole> _roleManager;
        private readonly TokenService _tokenService;
        private readonly AppDbContext _context;

        public AuthController(
            UserManager<ApplicationUser> userManager,
            RoleManager<IdentityRole> roleManager,
            TokenService tokenService,
            AppDbContext context)
        {
            _userManager = userManager;
            _roleManager = roleManager;
            _tokenService = tokenService;
            _context = context;
        }

        private async Task GenerateAndLogCode(string email, string type)
        {
            var code = new Random().Next(100000, 999999).ToString();

            _context.EmailVerificationCodes.Add(new EmailVerificationCode
            {
                Email = email.ToLower(),
                Code = code,
                Type = type,
                ExpiresAt = DateTime.UtcNow.AddMinutes(10),
                IsUsed = false
            });
            await _context.SaveChangesAsync();

            Console.WriteLine($"[MOCK EMAIL] {email} adresine {type} kodu: {code}");
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterRequest request)
        {
            var existing = await _userManager.FindByEmailAsync(request.Email);
            if (existing != null)
                return BadRequest(new { message = "Bu e-posta adresi zaten kayıtlı." });

            var user = new ApplicationUser
            {
                UserName = request.Email,
                Email = request.Email,
                FirstName = request.FirstName,
                LastName = request.LastName,
                IsActive = true,
                EmailConfirmed = false
            };

            var result = await _userManager.CreateAsync(user, request.Password);
            if (!result.Succeeded)
                return BadRequest(new { message = string.Join(" ", result.Errors.Select(e => e.Description)) });

            if (!await _roleManager.RoleExistsAsync("User"))
                await _roleManager.CreateAsync(new IdentityRole("User"));

            await _userManager.AddToRoleAsync(user, "User");

            await GenerateAndLogCode(user.Email!, "verify");

            return Ok(new { message = "Kayıt başarılı, doğrulama kodu gönderildi.", email = user.Email });
        }

        [HttpPost("verify-email")]
        public async Task<IActionResult> VerifyEmail(VerifyEmailRequest request)
        {
            var entry = _context.EmailVerificationCodes
                .Where(c => c.Email == request.Email.ToLower() && c.Type == "verify" && !c.IsUsed)
                .OrderByDescending(c => c.Id)
                .FirstOrDefault();

            if (entry == null || entry.Code != request.Code)
                return BadRequest(new { message = "Doğrulama kodu hatalı." });

            if (entry.ExpiresAt < DateTime.UtcNow)
                return BadRequest(new { message = "Doğrulama kodunun süresi doldu, yeni kod isteyin." });

            var user = await _userManager.FindByEmailAsync(request.Email);
            if (user == null) return NotFound(new { message = "Kullanıcı bulunamadı." });

            user.EmailConfirmed = true;
            await _userManager.UpdateAsync(user);

            entry.IsUsed = true;
            await _context.SaveChangesAsync();

            return Ok(new { verified = true });
        }

        [HttpPost("resend-code")]
        public async Task<IActionResult> ResendCode(ResendCodeRequest request)
        {
            var user = await _userManager.FindByEmailAsync(request.Email);
            if (user == null) return NotFound(new { message = "Kullanıcı bulunamadı." });

            await GenerateAndLogCode(request.Email, "verify");
            return Ok(new { sent = true });
        }

        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword(ForgotPasswordRequest request)
        {
            var user = await _userManager.FindByEmailAsync(request.Email);
            if (user != null)
            {
                await GenerateAndLogCode(request.Email, "reset");
            }
            return Ok(new { sent = true });
        }

        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword(ResetPasswordRequest request)
        {
            var entry = _context.EmailVerificationCodes
                .Where(c => c.Email == request.Email.ToLower() && c.Type == "reset" && !c.IsUsed)
                .OrderByDescending(c => c.Id)
                .FirstOrDefault();

            if (entry == null || entry.Code != request.Code)
                return BadRequest(new { message = "Kod geçersiz veya süresi dolmuş." });

            if (entry.ExpiresAt < DateTime.UtcNow)
                return BadRequest(new { message = "Kodun süresi dolmuş." });

            var user = await _userManager.FindByEmailAsync(request.Email);
            if (user == null) return NotFound(new { message = "Kullanıcı bulunamadı." });

            var removeResult = await _userManager.RemovePasswordAsync(user);
            if (!removeResult.Succeeded)
                return BadRequest(new { message = "Şifre güncellenemedi." });

            var addResult = await _userManager.AddPasswordAsync(user, request.NewPassword);
            if (!addResult.Succeeded)
                return BadRequest(new { message = string.Join(" ", addResult.Errors.Select(e => e.Description)) });

            entry.IsUsed = true;
            await _context.SaveChangesAsync();

            return Ok(new { reset = true });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginRequest request)
        {
            var user = await _userManager.FindByEmailAsync(request.Email);
            if (user == null)
                return Unauthorized(new { message = "E-posta veya şifre hatalı." });

            if (!user.IsActive)
                return StatusCode(403, new { message = "Hesabınız pasif duruma alınmış." });

            var passwordValid = await _userManager.CheckPasswordAsync(user, request.Password);
            if (!passwordValid)
                return Unauthorized(new { message = "E-posta veya şifre hatalı." });

            if (!user.EmailConfirmed)
                return StatusCode(403, new { message = "Hesabınız henüz doğrulanmamış. Lütfen e-posta doğrulama adımını tamamlayın." });

            var roles = await _userManager.GetRolesAsync(user);
            var role = roles.FirstOrDefault() ?? "User";

            var token = _tokenService.CreateToken(user, role);

            return Ok(new LoginResponse
            {
                AccessToken = token,
                UserId = user.Id,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Email = user.Email ?? string.Empty,
                Role = role
            });
        }

        [HttpGet("me")]
        [Microsoft.AspNetCore.Authorization.Authorize]
        public async Task<IActionResult> Me()
        {
            var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            if (userId == null) return Unauthorized();

            var user = await _userManager.FindByIdAsync(userId);
            if (user == null) return NotFound();

            var roles = await _userManager.GetRolesAsync(user);

            return Ok(new
            {
                id = user.Id,
                firstName = user.FirstName,
                lastName = user.LastName,
                email = user.Email,
                role = roles.FirstOrDefault() ?? "User"
            });
        }
    }
}