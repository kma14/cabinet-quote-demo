namespace backend.Domain;

public static class PricingRules
{
    // Base cabinet pricing per 600mm unit
    public const double BaseCabinetPricePer600mm = 800.0;
    
    // Sink cabinet multiplier (more expensive due to cutout)
    public const double SinkCabinetMultiplier = 1.4;
    
    // Benchtop cost per linear metre
    public const double BenchtopCostPerMetre = 450.0;
    
    // Finish multipliers
    public static readonly Dictionary<string, double> FinishMultipliers = new()
    {
        { "white_matte", 1.0 },
        { "grey_matte", 1.1 },
        { "oak", 1.3 },
        { "walnut", 1.5 }
    };
    
    // Benchtop multipliers
    public static readonly Dictionary<string, double> BenchtopMultipliers = new()
    {
        { "laminate", 1.0 },
        { "stone", 2.5 },
        { "timber", 1.8 }
    };
    
    // Standard cabinet depth (for benchtop calculation)
    public const int StandardCabinetDepth = 600; // mm
}
