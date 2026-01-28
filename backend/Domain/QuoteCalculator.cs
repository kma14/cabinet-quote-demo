namespace backend.Domain;

public class QuoteCalculator
{
    public QuoteResult Calculate(KitchenConfig config)
    {
        double totalPrice = 0;
        
        // Calculate cabinet costs
        foreach (var cabinet in config.Cabinets)
        {
            double cabinetPrice = CalculateCabinetPrice(cabinet);
            totalPrice += cabinetPrice;
        }
        
        // Calculate benchtop cost
        double benchtopLength = config.Run.Length / 1000.0; // Convert mm to metres
        double benchtopCost = benchtopLength * PricingRules.BenchtopCostPerMetre;
        
        // Apply benchtop multiplier
        if (PricingRules.BenchtopMultipliers.TryGetValue(config.Style.Benchtop, out var benchtopMultiplier))
        {
            benchtopCost *= benchtopMultiplier;
        }
        
        totalPrice += benchtopCost;
        
        // Apply finish multiplier
        if (PricingRules.FinishMultipliers.TryGetValue(config.Style.Finish, out var finishMultiplier))
        {
            totalPrice *= finishMultiplier;
        }
        
        // Round to nearest dollar
        int estimatedPrice = (int)Math.Round(totalPrice);
        
        // Calculate lead time (simple rule: 4-8 weeks based on complexity)
        int leadTimeWeeks = CalculateLeadTime(config);
        
        return new QuoteResult
        {
            EstimatedPrice = estimatedPrice,
            Range = "±15%",
            LeadTimeWeeks = leadTimeWeeks
        };
    }
    
    private double CalculateCabinetPrice(Cabinet cabinet)
    {
        // Price per 600mm unit
        double units = cabinet.Width / 600.0;
        double basePrice = units * PricingRules.BaseCabinetPricePer600mm;
        
        // Apply type multiplier
        if (cabinet.Type == "sink")
        {
            basePrice *= PricingRules.SinkCabinetMultiplier;
        }
        
        return basePrice;
    }
    
    private int CalculateLeadTime(KitchenConfig config)
    {
        // Simple heuristic: more cabinets = longer lead time
        int cabinetCount = config.Cabinets.Count;
        
        if (cabinetCount <= 3)
            return 4;
        else if (cabinetCount <= 6)
            return 5;
        else if (cabinetCount <= 9)
            return 6;
        else
            return 8;
    }
}

public class QuoteResult
{
    public int EstimatedPrice { get; set; }
    public string Range { get; set; } = string.Empty;
    public int LeadTimeWeeks { get; set; }
}
