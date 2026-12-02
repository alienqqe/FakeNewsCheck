using FakeNewsWebApp.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace FakeNewsWebApp.Filters;

public class ModelUnavailableExceptionFilter : IExceptionFilter
{
    private readonly ILogger<ModelUnavailableExceptionFilter> _logger;

    public ModelUnavailableExceptionFilter(ILogger<ModelUnavailableExceptionFilter> logger)
    {
        _logger = logger;
    }

    public void OnException(ExceptionContext context)
    {
        if (context.Exception is not ModelUnavailableException exception)
        {
            return;
        }

        _logger.LogWarning(exception, "The verification model is unavailable.");
        context.Result = new ObjectResult(new { message = exception.Message, code = exception.Code })
        {
            StatusCode = StatusCodes.Status503ServiceUnavailable
        };
        context.ExceptionHandled = true;
    }
}
