using FakeNewsWebApp.Services;
using Microsoft.AspNetCore.Mvc;

namespace FakeNewsWebApp.Controllers;

[ApiController]
[Route("api/model/status")]
public class ModelStatusController : ControllerBase
{
    private readonly ModelReadinessClient _model;

    public ModelStatusController(ModelReadinessClient model)
    {
        _model = model;
    }

    [HttpGet]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public async Task<ActionResult<ModelReadinessResponse>> Get(CancellationToken cancellationToken)
    {
        return Ok(await _model.CheckAsync(cancellationToken));
    }
}
