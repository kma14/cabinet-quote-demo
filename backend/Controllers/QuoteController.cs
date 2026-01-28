using Microsoft.AspNetCore.Mvc;
using backend.Domain;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class QuoteController : ControllerBase
{
    private readonly QuoteCalculator _calculator;

    public QuoteController()
    {
        _calculator = new QuoteCalculator();
    }

    [HttpPost]
    public IActionResult GetQuote([FromBody] KitchenConfig config)
    {
        if (config == null)
        {
            return BadRequest("Kitchen configuration is required");
        }

        try
        {
            var quote = _calculator.Calculate(config);
            return Ok(quote);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }
}
